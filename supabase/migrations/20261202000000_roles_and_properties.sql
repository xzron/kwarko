-- Kwarko: organisations, role-based memberships, properties, units, leases.
--
-- Access model
--   organizations  : an agency / management company (or a solo landlord's own org)
--   memberships    : (user, org, role, property?) — property_id NULL means org-wide
--     admin      org-wide; full control, manages members
--     manager    org-wide or per property; runs day-to-day operations
--     landlord   per property; owner view (income, occupancy, leases)
--     caretaker  per property; on-site staff (units, later maintenance)
--     tenant     per property; sees only their own lease(s)
--   Every table is protected by row-level security using the helper functions below.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.member_role as enum ('admin', 'manager', 'landlord', 'caretaker', 'tenant');
create type public.unit_status as enum ('vacant', 'occupied', 'maintenance');
create type public.lease_status as enum ('draft', 'active', 'ended');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  phone       text,
  created_at  timestamptz not null default now()
);

create table public.organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(trim(name)) > 0),
  created_by  uuid references auth.users (id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now()
);

create table public.properties (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.organizations (id) on delete cascade,
  name        text not null check (length(trim(name)) > 0),
  address     text,
  city        text,
  created_at  timestamptz not null default now()
);
create index on public.properties (org_id);

create table public.memberships (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.organizations (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  role        public.member_role not null,
  property_id uuid references public.properties (id) on delete cascade,
  created_at  timestamptz not null default now(),
  -- admins are always org-wide; landlords, caretakers and tenants are always tied to a property
  constraint membership_scope check (
    (role = 'admin' and property_id is null)
    or (role = 'manager')
    or (role in ('landlord', 'caretaker', 'tenant') and property_id is not null)
  )
);
create unique index memberships_unique
  on public.memberships (org_id, user_id, role, coalesce(property_id, '00000000-0000-0000-0000-000000000000'::uuid));
create index on public.memberships (user_id);
create index on public.memberships (property_id);

create table public.units (
  id            uuid primary key default gen_random_uuid(),
  property_id   uuid not null references public.properties (id) on delete cascade,
  label         text not null,                 -- e.g. "A4", "Shop 2"
  bedrooms      smallint,
  monthly_rent  numeric(12, 2),                -- KES
  status        public.unit_status not null default 'vacant',
  created_at    timestamptz not null default now(),
  unique (property_id, label)
);

create table public.leases (
  id            uuid primary key default gen_random_uuid(),
  unit_id       uuid not null references public.units (id) on delete restrict,
  tenant_id     uuid not null references auth.users (id) on delete restrict,
  start_date    date not null,
  end_date      date,
  monthly_rent  numeric(12, 2) not null check (monthly_rent >= 0),
  deposit       numeric(12, 2) not null default 0 check (deposit >= 0),
  rent_due_day  smallint not null default 1 check (rent_due_day between 1 and 28),
  status        public.lease_status not null default 'draft',
  created_at    timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);
create index on public.leases (unit_id);
create index on public.leases (tenant_id);

-- Keep memberships consistent: a property-scoped membership must belong to the property's org.
create function public.check_membership_property_org() returns trigger
language plpgsql as $$
begin
  if new.property_id is not null and not exists (
    select 1 from public.properties p where p.id = new.property_id and p.org_id = new.org_id
  ) then
    raise exception 'property % does not belong to organization %', new.property_id, new.org_id;
  end if;
  return new;
end $$;

create trigger memberships_property_org
  before insert or update on public.memberships
  for each row execute function public.check_membership_property_org();

-- ---------------------------------------------------------------------------
-- Profiles are created automatically on sign-up
-- ---------------------------------------------------------------------------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'phone');
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Access helpers (security definer so policies don't recurse through RLS)
-- ---------------------------------------------------------------------------

-- admin, or org-wide manager
create function public.is_org_staff(_org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.memberships m
    where m.org_id = _org and m.user_id = auth.uid()
      and (m.role = 'admin' or (m.role = 'manager' and m.property_id is null))
  );
$$;

create function public.is_org_admin(_org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.memberships m
    where m.org_id = _org and m.user_id = auth.uid() and m.role = 'admin'
  );
$$;

create function public.is_org_member(_org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.memberships m where m.org_id = _org and m.user_id = auth.uid());
$$;

-- current user's roles on a property (including org-wide staff roles)
create function public.property_roles(_property uuid) returns public.member_role[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(distinct m.role), '{}')
  from public.properties p
  join public.memberships m on m.org_id = p.org_id and m.user_id = auth.uid()
  where p.id = _property
    and (m.property_id = p.id or (m.property_id is null and m.role in ('admin', 'manager')));
$$;

create function public.can_view_property(_property uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select cardinality(public.property_roles(_property)) > 0;
$$;

create function public.can_manage_property(_property uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.property_roles(_property) && array['admin', 'manager']::public.member_role[];
$$;

-- who may see unit / lease data beyond their own lease
create function public.can_view_property_units(_property uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.property_roles(_property) && array['admin', 'manager', 'landlord', 'caretaker']::public.member_role[];
$$;

create function public.can_view_property_leases(_property uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.property_roles(_property) && array['admin', 'manager', 'landlord']::public.member_role[];
$$;

-- unit lookups used by policies (definer: avoids units <-> leases policy recursion)
create function public.unit_property(_unit uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select u.property_id from public.units u where u.id = _unit;
$$;

create function public.is_unit_tenant(_unit uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.leases l where l.unit_id = _unit and l.tenant_id = auth.uid());
$$;

create function public.shares_org_with(_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.memberships a
    join public.memberships b on b.org_id = a.org_id
    where a.user_id = auth.uid() and b.user_id = _user
  );
$$;

-- Create an organisation and make the caller its admin (used for onboarding).
create function public.create_organization(_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  _org uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  insert into public.organizations (name, created_by) values (trim(_name), auth.uid()) returning id into _org;
  insert into public.memberships (org_id, user_id, role) values (_org, auth.uid(), 'admin');
  return _org;
end $$;

revoke execute on function public.create_organization(text) from public, anon;
grant execute on function public.create_organization(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.profiles      enable row level security;
alter table public.organizations enable row level security;
alter table public.memberships   enable row level security;
alter table public.properties    enable row level security;
alter table public.units         enable row level security;
alter table public.leases        enable row level security;

-- profiles: yourself, plus people you share an organisation with
create policy "profiles: read self or co-members" on public.profiles
  for select to authenticated using (id = auth.uid() or public.shares_org_with(id));
create policy "profiles: update self" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- organizations: members read; admins rename/delete; creation goes through create_organization()
create policy "orgs: members read" on public.organizations
  for select to authenticated using (public.is_org_member(id));
create policy "orgs: admins update" on public.organizations
  for update to authenticated using (public.is_org_admin(id)) with check (public.is_org_admin(id));
create policy "orgs: admins delete" on public.organizations
  for delete to authenticated using (public.is_org_admin(id));

-- memberships: see your own; staff see the org's; staff add/remove non-admin roles, admins anything
create policy "memberships: read own or as staff" on public.memberships
  for select to authenticated using (user_id = auth.uid() or public.is_org_staff(org_id));
create policy "memberships: staff insert" on public.memberships
  for insert to authenticated with check (
    public.is_org_admin(org_id)
    or (public.is_org_staff(org_id) and role in ('landlord', 'caretaker', 'tenant'))
  );
create policy "memberships: staff update" on public.memberships
  for update to authenticated
  using (public.is_org_admin(org_id) or (public.is_org_staff(org_id) and role in ('landlord', 'caretaker', 'tenant')))
  with check (public.is_org_admin(org_id) or (public.is_org_staff(org_id) and role in ('landlord', 'caretaker', 'tenant')));
create policy "memberships: staff delete" on public.memberships
  for delete to authenticated using (
    public.is_org_admin(org_id)
    or (public.is_org_staff(org_id) and role in ('landlord', 'caretaker', 'tenant'))
  );

-- properties: anyone with a role on it reads; org staff create/edit; admins delete
create policy "properties: read" on public.properties
  for select to authenticated using (public.can_view_property(id));
create policy "properties: staff insert" on public.properties
  for insert to authenticated with check (public.is_org_staff(org_id));
create policy "properties: managers update" on public.properties
  for update to authenticated using (public.can_manage_property(id)) with check (public.is_org_staff(org_id) or public.can_manage_property(id));
create policy "properties: admins delete" on public.properties
  for delete to authenticated using (public.is_org_admin(org_id));

-- units: staff, landlords and caretakers read all units; tenants read the unit they lease
create policy "units: read" on public.units
  for select to authenticated using (
    public.can_view_property_units(property_id)
    or public.is_unit_tenant(id)
  );
create policy "units: managers write" on public.units
  for all to authenticated
  using (public.can_manage_property(property_id))
  with check (public.can_manage_property(property_id));

-- leases: managers and landlords read the property's leases; tenants read their own
create policy "leases: read" on public.leases
  for select to authenticated using (
    tenant_id = auth.uid()
    or public.can_view_property_leases(public.unit_property(unit_id))
  );
create policy "leases: managers write" on public.leases
  for all to authenticated
  using (public.can_manage_property(public.unit_property(unit_id)))
  with check (public.can_manage_property(public.unit_property(unit_id)));
