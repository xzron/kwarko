-- Invitations, adding tenants to units, lease-driven unit status, tighter profile privacy.
--
-- Flow
--   * Managers call invite_member() (landlord / caretaker / manager / tenant on a property) or
--     add_tenant() (tenant + lease on a unit).
--   * If the email already belongs to a confirmed account, access (and the lease) is granted at once.
--   * Otherwise an invitation is stored and claimed automatically when that email signs up and is
--     confirmed (claiming waits for confirmation so nobody can take an invite by typing an email).

-- ---------------------------------------------------------------------------
-- Profiles: keep a copy of the email so managers can see who is who
-- ---------------------------------------------------------------------------
alter table public.profiles add column email text;
update public.profiles p set email = u.email from auth.users u where u.id = p.id;

-- Users may edit only their name and phone; email is synced from auth.users by trigger.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, phone) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Invitations
-- ---------------------------------------------------------------------------
create table public.invitations (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.organizations (id) on delete cascade,
  property_id   uuid references public.properties (id) on delete cascade,
  unit_id       uuid references public.units (id) on delete cascade,
  email         text not null check (email = lower(trim(email)) and email like '%_@_%'),
  full_name     text,
  role          public.member_role not null,
  -- lease terms, when inviting a tenant into a unit
  monthly_rent  numeric(12, 2) check (monthly_rent >= 0),
  deposit       numeric(12, 2) check (deposit >= 0),
  rent_due_day  smallint check (rent_due_day between 1 and 28),
  start_date    date,
  invited_by    uuid references auth.users (id) on delete set null default auth.uid(),
  created_at    timestamptz not null default now(),
  accepted_at   timestamptz,
  accepted_by   uuid references auth.users (id) on delete set null,
  constraint invitation_scope check (role <> 'admin' and (role = 'manager' or property_id is not null)),
  constraint invitation_unit check (
    unit_id is null
    or (role = 'tenant' and property_id is not null and monthly_rent is not null and start_date is not null)
  )
);
create index on public.invitations (email) where accepted_at is null;
create index on public.invitations (property_id);
-- one pending tenant per unit, one pending invite per person/role/property
create unique index invitations_pending_unit
  on public.invitations (unit_id) where accepted_at is null and unit_id is not null;
create unique index invitations_pending_member
  on public.invitations (org_id, email, role, coalesce(property_id, '00000000-0000-0000-0000-000000000000'::uuid))
  where accepted_at is null and unit_id is null;

alter table public.invitations enable row level security;

create policy "invitations: managers read" on public.invitations
  for select to authenticated using (
    public.is_org_staff(org_id) or (property_id is not null and public.can_manage_property(property_id))
  );
create policy "invitations: managers cancel pending" on public.invitations
  for delete to authenticated using (
    accepted_at is null
    and (public.is_org_staff(org_id) or (property_id is not null and public.can_manage_property(property_id)))
  );
-- No insert/update policies: invitations are created and claimed only through the functions below.

-- ---------------------------------------------------------------------------
-- Leases: one active lease per unit; unit status follows leases
-- ---------------------------------------------------------------------------
create unique index leases_one_active_per_unit on public.leases (unit_id) where status = 'active';

create function public.sync_unit_status() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  _unit uuid := coalesce(new.unit_id, old.unit_id);
begin
  update public.units u
  set status = case
    when exists (select 1 from public.leases l where l.unit_id = _unit and l.status = 'active') then 'occupied'
    when u.status = 'occupied' then 'vacant'
    else u.status
  end::public.unit_status
  where u.id = _unit;
  return null;
end $$;

create trigger leases_sync_unit_status
  after insert or update of status, unit_id or delete on public.leases
  for each row execute function public.sync_unit_status();

-- ---------------------------------------------------------------------------
-- Claiming invitations
-- ---------------------------------------------------------------------------
create function public.claim_invitations(_user uuid, _email text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  inv public.invitations;
begin
  for inv in
    select * from public.invitations
    where email = lower(trim(_email)) and accepted_at is null
    for update
  loop
    insert into public.memberships (org_id, user_id, role, property_id)
    values (inv.org_id, _user, inv.role, inv.property_id)
    on conflict do nothing;

    if inv.unit_id is not null
       and not exists (select 1 from public.leases l where l.unit_id = inv.unit_id and l.status = 'active') then
      insert into public.leases (unit_id, tenant_id, start_date, monthly_rent, deposit, rent_due_day, status)
      values (inv.unit_id, _user, inv.start_date, inv.monthly_rent, coalesce(inv.deposit, 0),
              coalesce(inv.rent_due_day, 1), 'active');
    end if;

    update public.invitations set accepted_at = now(), accepted_by = _user where id = inv.id;
  end loop;
end $$;

revoke execute on function public.claim_invitations(uuid, text) from public, anon, authenticated;

-- New users: create the profile, and claim invitations if the email is already confirmed
-- (e.g. when email confirmation is turned off).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'phone', new.email);
  if new.email_confirmed_at is not null then
    perform public.claim_invitations(new.id, new.email);
  end if;
  return new;
end $$;

-- Existing users: claim on email confirmation, and keep profiles.email in sync.
create function public.handle_user_updated() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email is distinct from old.email then
    update public.profiles set email = new.email where id = new.id;
  end if;
  if new.email_confirmed_at is not null and old.email_confirmed_at is null then
    perform public.claim_invitations(new.id, new.email);
  end if;
  return new;
end $$;

create trigger on_auth_user_updated
  after update of email, email_confirmed_at on auth.users
  for each row execute function public.handle_user_updated();

-- ---------------------------------------------------------------------------
-- Manager actions
-- ---------------------------------------------------------------------------

-- confirmed account for an email, if any
create function public.confirmed_user_by_email(_email text) returns uuid
language sql stable security definer set search_path = '' as $$
  select id from auth.users
  where lower(email) = lower(trim(_email)) and email_confirmed_at is not null
  limit 1;
$$;
revoke execute on function public.confirmed_user_by_email(text) from public, anon, authenticated;

-- Invite a landlord, caretaker, manager or tenant to a property. Returns 'added' or 'invited'.
create function public.invite_member(_property uuid, _email text, _role public.member_role, _full_name text default null)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  _org uuid;
  _user uuid;
  _clean text := lower(trim(_email));
begin
  select org_id into _org from public.properties where id = _property;
  if _org is null or not public.can_manage_property(_property) then
    raise exception 'You can''t add people to this property.' using errcode = '42501';
  end if;
  if _role = 'admin' then
    raise exception 'Admins can''t be invited to a property.';
  end if;
  if _role = 'manager' and not public.is_org_admin(_org) then
    raise exception 'Only organisation admins can add managers.' using errcode = '42501';
  end if;
  if _clean !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'That email address doesn''t look right.';
  end if;

  _user := public.confirmed_user_by_email(_clean);
  if _user is not null then
    insert into public.memberships (org_id, user_id, role, property_id)
    values (_org, _user, _role, _property)
    on conflict do nothing;
    return 'added';
  end if;

  insert into public.invitations (org_id, property_id, email, full_name, role)
  values (_org, _property, _clean, nullif(trim(_full_name), ''), _role)
  on conflict do nothing;
  return 'invited';
end $$;

-- Put a tenant into a unit with lease terms. Returns 'added' (lease active now) or 'invited'.
create function public.add_tenant(
  _unit uuid,
  _email text,
  _monthly_rent numeric,
  _start_date date,
  _deposit numeric default 0,
  _rent_due_day integer default 1,
  _full_name text default null
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  _property uuid := public.unit_property(_unit);
  _org uuid;
  _user uuid;
  _clean text := lower(trim(_email));
begin
  if _property is null or not public.can_manage_property(_property) then
    raise exception 'You can''t add tenants to this unit.' using errcode = '42501';
  end if;
  if _clean !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'That email address doesn''t look right.';
  end if;
  if _monthly_rent is null or _monthly_rent < 0 then
    raise exception 'Enter the monthly rent.';
  end if;
  if coalesce(_deposit, 0) < 0 then
    raise exception 'Deposit can''t be negative.';
  end if;
  if _rent_due_day is null or _rent_due_day not between 1 and 28 then
    raise exception 'Rent due day must be between 1 and 28.';
  end if;
  if _start_date is null then
    raise exception 'Enter the lease start date.';
  end if;
  if exists (select 1 from public.leases where unit_id = _unit and status = 'active') then
    raise exception 'This unit already has an active lease. End it first.';
  end if;
  if exists (select 1 from public.invitations where unit_id = _unit and accepted_at is null) then
    raise exception 'This unit already has a pending tenant invite. Cancel it first.';
  end if;

  select org_id into _org from public.properties where id = _property;
  _user := public.confirmed_user_by_email(_clean);

  if _user is not null then
    insert into public.memberships (org_id, user_id, role, property_id)
    values (_org, _user, 'tenant', _property)
    on conflict do nothing;
    insert into public.leases (unit_id, tenant_id, start_date, monthly_rent, deposit, rent_due_day, status)
    values (_unit, _user, _start_date, _monthly_rent, coalesce(_deposit, 0), _rent_due_day, 'active');
    return 'added';
  end if;

  insert into public.invitations
    (org_id, property_id, unit_id, email, full_name, role, monthly_rent, deposit, rent_due_day, start_date)
  values
    (_org, _property, _unit, _clean, nullif(trim(_full_name), ''), 'tenant', _monthly_rent,
     coalesce(_deposit, 0), _rent_due_day, _start_date);
  return 'invited';
end $$;

revoke execute on function public.invite_member(uuid, text, public.member_role, text) from public, anon;
grant execute on function public.invite_member(uuid, text, public.member_role, text) to authenticated;
revoke execute on function public.add_tenant(uuid, text, numeric, date, numeric, integer, text) from public, anon;
grant execute on function public.add_tenant(uuid, text, numeric, date, numeric, integer, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Property-level managers can see and remove the property's members
-- ---------------------------------------------------------------------------
drop policy "memberships: read own or as staff" on public.memberships;
create policy "memberships: read own or as manager" on public.memberships
  for select to authenticated using (
    user_id = auth.uid()
    or public.is_org_staff(org_id)
    or (property_id is not null and public.can_manage_property(property_id))
  );

create policy "memberships: property managers delete" on public.memberships
  for delete to authenticated using (
    property_id is not null
    and role in ('landlord', 'caretaker', 'tenant')
    and public.can_manage_property(property_id)
  );

-- ---------------------------------------------------------------------------
-- Profile privacy: replace "anyone in the same org" with role-based visibility
--   * yourself
--   * org staff see everyone in their org
--   * managers, landlords and caretakers see people on their properties
--   * anyone on a property sees that property's managers and caretakers (who to call)
-- ---------------------------------------------------------------------------
create function public.can_see_profile(_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select _user = auth.uid() or exists (
    select 1 from public.memberships b
    where b.user_id = _user
      and (
        public.is_org_staff(b.org_id)
        or (b.property_id is not null
            and public.property_roles(b.property_id) && array['admin', 'manager', 'landlord', 'caretaker']::public.member_role[])
        or (b.property_id is not null and b.role in ('manager', 'caretaker') and public.can_view_property(b.property_id))
      )
  );
$$;

drop policy "profiles: read self or co-members" on public.profiles;
drop function public.shares_org_with(uuid);
create policy "profiles: read when related" on public.profiles
  for select to authenticated using (public.can_see_profile(id));
