-- Maintenance: tenants (or staff on their behalf) report repairs; caretakers and managers work them;
-- costly jobs can be sent to the landlord for approval. Every change is kept as a timeline entry.
-- Run after 20261203030000_rent_and_payments.sql.

create type public.maintenance_status as enum ('open', 'in_progress', 'resolved', 'cancelled');
create type public.maintenance_priority as enum ('low', 'normal', 'urgent');
create type public.maintenance_category as enum (
  'plumbing', 'electrical', 'doors_windows', 'roof_walls', 'appliances', 'pests', 'security', 'cleaning', 'other'
);
create type public.approval_status as enum ('pending', 'approved', 'declined');

create table public.maintenance_requests (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references public.organizations (id) on delete cascade,
  property_id     uuid not null references public.properties (id) on delete cascade,
  unit_id         uuid references public.units (id) on delete set null,      -- null = common area
  tenant_id       uuid references public.tenants (id) on delete set null,    -- tenant of the unit when reported
  title           text not null check (length(trim(title)) between 3 and 120),
  details         text,
  category        public.maintenance_category not null default 'other',
  priority        public.maintenance_priority not null default 'normal',
  status          public.maintenance_status not null default 'open',
  estimated_cost  numeric(12, 2) check (estimated_cost >= 0),
  approval_status public.approval_status,
  reported_by     uuid references auth.users (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  resolved_at     timestamptz
);
create index on public.maintenance_requests (property_id, status);
create index on public.maintenance_requests (tenant_id);

-- Timeline: reports, status changes, approvals and comments.
create table public.maintenance_updates (
  id           uuid primary key default gen_random_uuid(),
  request_id   uuid not null references public.maintenance_requests (id) on delete cascade,
  author_id    uuid references auth.users (id) on delete set null,
  author_name  text not null,     -- snapshot, so tenants never need to read staff profiles
  author_role  text not null check (author_role in ('tenant', 'caretaker', 'manager', 'landlord')),
  body         text,
  status       public.maintenance_status,   -- set when this entry changed the status
  approval     public.approval_status,      -- set when this entry changed the approval
  created_at   timestamptz not null default now()
);
create index on public.maintenance_updates (request_id, created_at);

-- ---------------------------------------------------------------------------
-- Access
-- ---------------------------------------------------------------------------

-- How the current user acts on a request: manager, caretaker, landlord, tenant, or null (no access).
create function public.maintenance_actor(_property uuid, _tenant uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
declare
  roles public.member_role[] := public.property_roles(_property);
begin
  if roles && array['admin', 'manager']::public.member_role[] then return 'manager'; end if;
  if 'caretaker' = any(roles) then return 'caretaker'; end if;
  if 'landlord' = any(roles) then return 'landlord'; end if;
  if _tenant is not null and public.is_tenant_user(_tenant) then return 'tenant'; end if;
  return null;
end $$;

create function public.can_view_maintenance(_request uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.maintenance_requests r
    where r.id = _request
      and (public.maintenance_actor(r.property_id, r.tenant_id) is not null or r.reported_by = auth.uid())
  );
$$;

alter table public.maintenance_requests enable row level security;
alter table public.maintenance_updates enable row level security;

create policy "maintenance: read" on public.maintenance_requests
  for select to authenticated using (
    public.can_view_property_units(property_id)
    or (tenant_id is not null and public.is_tenant_user(tenant_id))
    or reported_by = auth.uid()
  );
create policy "maintenance updates: read" on public.maintenance_updates
  for select to authenticated using (public.can_view_maintenance(request_id));
-- All writes go through the functions below.
revoke insert, update, delete on public.maintenance_requests, public.maintenance_updates from authenticated, anon;

create function public.current_user_display_name() returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(nullif(trim(full_name), ''), split_part(email, '@', 1), 'Someone')
  from public.profiles where id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- Reporting
-- ---------------------------------------------------------------------------
-- Tenants report for their own unit. Staff (managers, caretakers) report for any unit of the
-- property, or for a common area by passing _unit = null and the property.
create function public.create_maintenance_request(
  _property uuid,
  _unit uuid,
  _title text,
  _details text default null,
  _category public.maintenance_category default 'other',
  _priority public.maintenance_priority default 'normal'
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  _prop uuid := coalesce(public.unit_property(_unit), _property);
  _tenant uuid;
  _actor text;
  _org uuid;
  _id uuid;
begin
  if _unit is not null and public.unit_property(_unit) is null then
    raise exception 'That unit doesn''t exist.';
  end if;
  if _unit is not null then
    select tenant_id into _tenant from public.leases where unit_id = _unit and status = 'active';
  end if;

  _actor := public.maintenance_actor(_prop, _tenant);
  if _actor is null or _actor = 'landlord' or (_actor = 'tenant' and _unit is null) then
    raise exception 'You can''t report repairs here.' using errcode = '42501';
  end if;
  if length(trim(coalesce(_title, ''))) < 3 then
    raise exception 'Say briefly what needs fixing, like "Kitchen sink leaking".';
  end if;

  select org_id into _org from public.properties where id = _prop;

  insert into public.maintenance_requests
    (org_id, property_id, unit_id, tenant_id, title, details, category, priority, reported_by)
  values (_org, _prop, _unit, _tenant, left(trim(_title), 120), nullif(trim(_details), ''),
          coalesce(_category, 'other'), coalesce(_priority, 'normal'), auth.uid())
  returning id into _id;

  insert into public.maintenance_updates (request_id, author_id, author_name, author_role, status)
  values (_id, auth.uid(), public.current_user_display_name(), _actor, 'open');
  return _id;
end $$;

-- ---------------------------------------------------------------------------
-- Status changes. Staff: any status. Tenants: cancel while open, or reopen once resolved.
-- ---------------------------------------------------------------------------
create function public.set_maintenance_status(_request uuid, _status public.maintenance_status, _note text default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  r public.maintenance_requests;
  _actor text;
begin
  select * into r from public.maintenance_requests where id = _request for update;
  _actor := public.maintenance_actor(r.property_id, r.tenant_id);

  if r.id is null or _actor is null or _actor = 'landlord'
     or (_actor = 'tenant' and not (
           (_status = 'cancelled' and r.status = 'open')
        or (_status = 'open' and r.status = 'resolved')))
  then
    raise exception 'You can''t change this request.' using errcode = '42501';
  end if;
  if _status = r.status then
    raise exception 'It''s already %.', replace(_status::text, '_', ' ');
  end if;

  update public.maintenance_requests
  set status = _status,
      resolved_at = case when _status = 'resolved' then now() end,
      updated_at = now()
  where id = _request;

  insert into public.maintenance_updates (request_id, author_id, author_name, author_role, body, status)
  values (_request, auth.uid(), public.current_user_display_name(), _actor, nullif(trim(_note), ''), _status);
end $$;

-- ---------------------------------------------------------------------------
-- Landlord approval for costly work
-- ---------------------------------------------------------------------------
create function public.request_maintenance_approval(_request uuid, _cost numeric, _note text default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  r public.maintenance_requests;
begin
  select * into r from public.maintenance_requests where id = _request for update;
  if r.id is null or not public.can_manage_property(r.property_id) then
    raise exception 'Only managers can ask for approval.' using errcode = '42501';
  end if;
  if _cost is null or _cost <= 0 then
    raise exception 'Enter the estimated cost.';
  end if;
  if r.approval_status = 'pending' then
    raise exception 'Already waiting for the landlord.';
  end if;

  update public.maintenance_requests
  set estimated_cost = _cost, approval_status = 'pending', updated_at = now()
  where id = _request;

  insert into public.maintenance_updates (request_id, author_id, author_name, author_role, body, approval)
  values (_request, auth.uid(), public.current_user_display_name(), 'manager',
          concat_ws(E'\n', format('Estimated cost: KES %s', to_char(_cost, 'FM999,999,999,990')), nullif(trim(_note), '')),
          'pending');
end $$;

create function public.decide_maintenance_approval(_request uuid, _approve boolean, _note text default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  r public.maintenance_requests;
  _decision public.approval_status := case when _approve then 'approved' else 'declined' end;
begin
  select * into r from public.maintenance_requests where id = _request for update;
  if r.id is null or not ('landlord' = any(public.property_roles(r.property_id))) then
    raise exception 'Only the landlord can approve this.' using errcode = '42501';
  end if;
  if r.approval_status is distinct from 'pending' then
    raise exception 'This request isn''t waiting for approval.';
  end if;

  update public.maintenance_requests set approval_status = _decision, updated_at = now() where id = _request;

  insert into public.maintenance_updates (request_id, author_id, author_name, author_role, body, approval)
  values (_request, auth.uid(), public.current_user_display_name(), 'landlord', nullif(trim(_note), ''), _decision);
end $$;

-- ---------------------------------------------------------------------------
-- Comments (anyone who can see the request)
-- ---------------------------------------------------------------------------
create function public.comment_on_maintenance(_request uuid, _body text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  r public.maintenance_requests;
  _actor text;
begin
  select * into r from public.maintenance_requests where id = _request;
  _actor := public.maintenance_actor(r.property_id, r.tenant_id);
  if r.id is null or _actor is null then
    raise exception 'You can''t comment on this request.' using errcode = '42501';
  end if;
  if nullif(trim(_body), '') is null then
    raise exception 'Write a message first.';
  end if;

  update public.maintenance_requests set updated_at = now() where id = _request;
  insert into public.maintenance_updates (request_id, author_id, author_name, author_role, body)
  values (_request, auth.uid(), public.current_user_display_name(), _actor, left(trim(_body), 2000));
end $$;

revoke execute on function public.create_maintenance_request(uuid, uuid, text, text, public.maintenance_category, public.maintenance_priority) from public, anon;
revoke execute on function public.set_maintenance_status(uuid, public.maintenance_status, text) from public, anon;
revoke execute on function public.request_maintenance_approval(uuid, numeric, text) from public, anon;
revoke execute on function public.decide_maintenance_approval(uuid, boolean, text) from public, anon;
revoke execute on function public.comment_on_maintenance(uuid, text) from public, anon;
grant execute on function public.create_maintenance_request(uuid, uuid, text, text, public.maintenance_category, public.maintenance_priority) to authenticated;
grant execute on function public.set_maintenance_status(uuid, public.maintenance_status, text) to authenticated;
grant execute on function public.request_maintenance_approval(uuid, numeric, text) to authenticated;
grant execute on function public.decide_maintenance_approval(uuid, boolean, text) to authenticated;
grant execute on function public.comment_on_maintenance(uuid, text) to authenticated;
grant execute on function public.maintenance_actor(uuid, uuid) to authenticated;
