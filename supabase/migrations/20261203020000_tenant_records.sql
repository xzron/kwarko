-- Tenants become records that managers and caretakers create at move-in. A portal account is
-- optional: tenants.user_id links one when the tenant is invited and signs up.
-- Run after 20261203010000_invitations_and_tenancy.sql.

-- ---------------------------------------------------------------------------
-- Tenant records
-- ---------------------------------------------------------------------------
create table public.tenants (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.organizations (id) on delete cascade,
  full_name   text not null check (length(trim(full_name)) > 0),
  phone       text,
  email       text check (email is null or email = lower(trim(email))),
  id_number   text,                      -- national ID / passport, optional
  user_id     uuid references auth.users (id) on delete set null,   -- portal account, optional
  created_by  uuid references auth.users (id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now()
);
create index on public.tenants (org_id);
create index on public.tenants (user_id);

-- ---------------------------------------------------------------------------
-- Leases point at tenant records instead of user accounts
-- ---------------------------------------------------------------------------
alter table public.leases add column tenant_record uuid references public.tenants (id) on delete restrict;

-- one tenant record per (org, user) for existing account-based leases
insert into public.tenants (org_id, full_name, phone, email, user_id, created_by)
select distinct on (p.org_id, l.tenant_id)
  p.org_id,
  coalesce(nullif(trim(pr.full_name), ''), split_part(pr.email, '@', 1), 'Tenant'),
  pr.phone,
  lower(pr.email),
  l.tenant_id,
  null
from public.leases l
join public.units u on u.id = l.unit_id
join public.properties p on p.id = u.property_id
left join public.profiles pr on pr.id = l.tenant_id;

update public.leases l
set tenant_record = t.id
from public.units u, public.properties p, public.tenants t
where u.id = l.unit_id and p.id = u.property_id and t.org_id = p.org_id and t.user_id = l.tenant_id;

drop policy "leases: read" on public.leases;
drop policy "leases: managers write" on public.leases;
alter table public.leases drop column tenant_id;
alter table public.leases rename column tenant_record to tenant_id;
alter table public.leases alter column tenant_id set not null;
create index on public.leases (tenant_id);

-- ---------------------------------------------------------------------------
-- Invitations: no more lease terms; a tenant invite now points at a tenant record
-- ---------------------------------------------------------------------------
alter table public.invitations add column tenant_id uuid references public.tenants (id) on delete cascade;

-- Convert pending "tenant into unit" invites into tenant records + leases (+ a portal invite).
do $$
declare
  inv record;
  _tenant uuid;
begin
  for inv in select * from public.invitations where unit_id is not null and accepted_at is null loop
    insert into public.tenants (org_id, full_name, email, created_by)
    values (inv.org_id, coalesce(nullif(trim(inv.full_name), ''), split_part(inv.email, '@', 1)), inv.email, inv.invited_by)
    returning id into _tenant;

    if not exists (select 1 from public.leases where unit_id = inv.unit_id and status = 'active') then
      insert into public.leases (unit_id, tenant_id, start_date, monthly_rent, deposit, rent_due_day, status)
      values (inv.unit_id, _tenant, inv.start_date, inv.monthly_rent, coalesce(inv.deposit, 0),
              coalesce(inv.rent_due_day, 1), 'active');
    end if;

    update public.invitations set tenant_id = _tenant where id = inv.id;
  end loop;
end $$;

drop index if exists public.invitations_pending_unit;
drop index if exists public.invitations_pending_member;
alter table public.invitations
  drop constraint if exists invitation_unit,
  drop column unit_id,
  drop column monthly_rent,
  drop column deposit,
  drop column rent_due_day,
  drop column start_date,
  add constraint invitation_tenant check (tenant_id is null or role = 'tenant');

create unique index invitations_pending_member
  on public.invitations (org_id, email, role, coalesce(property_id, '00000000-0000-0000-0000-000000000000'::uuid))
  where accepted_at is null and tenant_id is null;
create unique index invitations_pending_tenant
  on public.invitations (tenant_id) where accepted_at is null and tenant_id is not null;

-- ---------------------------------------------------------------------------
-- Access helpers
-- ---------------------------------------------------------------------------

-- managers and caretakers handle move-ins and move-outs
create function public.can_manage_tenancy(_property uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.property_roles(_property) && array['admin', 'manager', 'caretaker']::public.member_role[];
$$;

-- caretakers now see who lives where (they record move-ins)
create or replace function public.can_view_property_leases(_property uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.property_roles(_property) && array['admin', 'manager', 'landlord', 'caretaker']::public.member_role[];
$$;

create or replace function public.is_unit_tenant(_unit uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.leases l join public.tenants t on t.id = l.tenant_id
    where l.unit_id = _unit and t.user_id = auth.uid()
  );
$$;

create function public.is_tenant_user(_tenant uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.tenants where id = _tenant and user_id = auth.uid());
$$;

create function public.can_view_tenant(_tenant uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.leases l
    where l.tenant_id = _tenant and public.can_view_property_leases(public.unit_property(l.unit_id))
  );
$$;

create function public.can_edit_tenant(_tenant uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.leases l
    where l.tenant_id = _tenant and public.can_manage_tenancy(public.unit_property(l.unit_id))
  );
$$;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.tenants enable row level security;

create policy "tenants: read" on public.tenants
  for select to authenticated using (
    user_id = auth.uid() or public.is_org_staff(org_id) or public.can_view_tenant(id)
  );
create policy "tenants: update" on public.tenants
  for update to authenticated
  using (public.is_org_staff(org_id) or public.can_edit_tenant(id))
  with check (public.is_org_staff(org_id) or public.can_edit_tenant(id));
-- Tenant records are created through add_tenant(); user_id is set only by invitations.
revoke insert, update, delete on public.tenants from authenticated, anon;
grant update (full_name, phone, email, id_number) on public.tenants to authenticated;

create policy "leases: read" on public.leases
  for select to authenticated using (
    public.is_tenant_user(tenant_id) or public.can_view_property_leases(public.unit_property(unit_id))
  );
create policy "leases: update by managers and caretakers" on public.leases
  for update to authenticated
  using (public.can_manage_tenancy(public.unit_property(unit_id)))
  with check (public.can_manage_tenancy(public.unit_property(unit_id)));
create policy "leases: managers delete" on public.leases
  for delete to authenticated using (public.can_manage_property(public.unit_property(unit_id)));
-- Leases are created through add_tenant().

-- ---------------------------------------------------------------------------
-- Move-in: create the tenant record and an active lease in one step
-- ---------------------------------------------------------------------------
drop function if exists public.add_tenant(uuid, text, numeric, date, numeric, integer, text);

create function public.add_tenant(
  _unit uuid,
  _full_name text,
  _phone text,
  _monthly_rent numeric,
  _start_date date,
  _deposit numeric default 0,
  _rent_due_day integer default 1,
  _email text default null,
  _id_number text default null
) returns uuid  -- the new tenant record's id
language plpgsql security definer set search_path = '' as $$
declare
  _property uuid := public.unit_property(_unit);
  _org uuid;
  _tenant uuid;
  _clean_email text := nullif(lower(trim(_email)), '');
begin
  if _property is null or not public.can_manage_tenancy(_property) then
    raise exception 'You can''t add tenants to this unit.' using errcode = '42501';
  end if;
  if nullif(trim(_full_name), '') is null then
    raise exception 'Enter the tenant''s name.';
  end if;
  if _clean_email is not null and _clean_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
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
    raise exception 'Enter the move-in date.';
  end if;
  if exists (select 1 from public.leases where unit_id = _unit and status = 'active') then
    raise exception 'This unit already has a tenant. Move them out first.';
  end if;

  select org_id into _org from public.properties where id = _property;

  insert into public.tenants (org_id, full_name, phone, email, id_number)
  values (_org, trim(_full_name), nullif(trim(_phone), ''), _clean_email, nullif(trim(_id_number), ''))
  returning id into _tenant;

  insert into public.leases (unit_id, tenant_id, start_date, monthly_rent, deposit, rent_due_day, status)
  values (_unit, _tenant, _start_date, _monthly_rent, coalesce(_deposit, 0), _rent_due_day, 'active');

  return _tenant;
end $$;

revoke execute on function public.add_tenant(uuid, text, text, numeric, date, numeric, integer, text, text) from public, anon;
grant execute on function public.add_tenant(uuid, text, text, numeric, date, numeric, integer, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Optional portal access for a tenant. Returns 'added' (account linked now) or 'invited'.
-- ---------------------------------------------------------------------------
create function public.invite_tenant_portal(_tenant uuid, _email text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  t public.tenants;
  _property uuid;
  _user uuid;
  _clean text := lower(trim(_email));
begin
  select * into t from public.tenants where id = _tenant;
  -- the property of the tenant's most recent lease
  select public.unit_property(l.unit_id) into _property
  from public.leases l where l.tenant_id = _tenant
  order by (l.status = 'active') desc, l.start_date desc limit 1;

  if t.id is null or _property is null
     or not (public.is_org_staff(t.org_id) or public.can_manage_tenancy(_property)) then
    raise exception 'You can''t invite this tenant.' using errcode = '42501';
  end if;
  if _clean is null or _clean !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Enter a valid email address for portal access.';
  end if;
  if t.user_id is not null then
    raise exception 'This tenant already has portal access.';
  end if;

  update public.tenants set email = _clean where id = _tenant;

  _user := public.confirmed_user_by_email(_clean);
  if _user is not null then
    update public.tenants set user_id = _user where id = _tenant;
    insert into public.memberships (org_id, user_id, role, property_id)
    values (t.org_id, _user, 'tenant', _property)
    on conflict do nothing;
    return 'added';
  end if;

  delete from public.invitations where tenant_id = _tenant and accepted_at is null;  -- replace an older invite
  insert into public.invitations (org_id, property_id, email, full_name, role, tenant_id)
  values (t.org_id, _property, _clean, t.full_name, 'tenant', _tenant);
  return 'invited';
end $$;

revoke execute on function public.invite_tenant_portal(uuid, text) from public, anon;
grant execute on function public.invite_tenant_portal(uuid, text) to authenticated;

-- Caretakers can cancel the tenant portal invites they can manage.
drop policy "invitations: managers cancel pending" on public.invitations;
create policy "invitations: cancel pending" on public.invitations
  for delete to authenticated using (
    accepted_at is null
    and (
      public.is_org_staff(org_id)
      or (property_id is not null and public.can_manage_property(property_id))
      or (tenant_id is not null and public.can_edit_tenant(tenant_id))
    )
  );
drop policy "invitations: managers read" on public.invitations;
create policy "invitations: read" on public.invitations
  for select to authenticated using (
    public.is_org_staff(org_id)
    or (property_id is not null and public.can_manage_property(property_id))
    or (tenant_id is not null and public.can_edit_tenant(tenant_id))
  );

-- ---------------------------------------------------------------------------
-- Claiming: link the tenant record instead of creating a lease
-- ---------------------------------------------------------------------------
create or replace function public.claim_invitations(_user uuid, _email text) returns void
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

    if inv.tenant_id is not null then
      update public.tenants set user_id = _user where id = inv.tenant_id and user_id is null;
    end if;

    update public.invitations set accepted_at = now(), accepted_by = _user where id = inv.id;
  end loop;
end $$;
