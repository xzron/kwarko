-- Rent & payments: how tenants pay (per property), monthly rent invoices, payments of any kind
-- (cash, M-Pesa, bank) recorded by staff, and numbered receipts. M-Pesa automation comes later.
-- Run after 20261203020000_tenant_records.sql.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.payment_option_kind as enum ('mpesa_paybill', 'mpesa_till', 'mpesa_phone', 'bank');
create type public.payment_method as enum ('cash', 'mpesa', 'bank', 'other');
create type public.payment_status as enum ('pending', 'confirmed', 'rejected');

create function public.nairobi_today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'Africa/Nairobi')::date;
$$;

-- Unguessable token for share links (invoices / receipts opened without an account).
create function public.new_share_token() returns text
language sql volatile set search_path = '' as $$
  select replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
$$;

-- ---------------------------------------------------------------------------
-- Where tenants pay
-- ---------------------------------------------------------------------------

-- Optional prefix for unit account numbers at a paybill: SUN → account "SUN-A12".
alter table public.properties
  add column account_code text check (account_code ~ '^[A-Z0-9]{1,6}$');

create table public.payment_options (
  id          uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties (id) on delete cascade,
  kind        public.payment_option_kind not null,
  number      text not null check (length(trim(number)) > 0),  -- paybill / till / phone / bank account no.
  name        text,      -- business name, account holder or bank name
  account     text,      -- fixed paybill account (e.g. a bank paybill); null = use the unit's account number
  created_at  timestamptz not null default now()
);
create index on public.payment_options (property_id);

alter table public.payment_options enable row level security;
create policy "payment options: read" on public.payment_options
  for select to authenticated using (public.can_view_property(property_id));
create policy "payment options: managers write" on public.payment_options
  for all to authenticated
  using (public.can_manage_property(property_id))
  with check (public.can_manage_property(property_id));

-- ---------------------------------------------------------------------------
-- Document numbers: INV-2026-0001, RCT-2026-0001 (per organisation, per year)
-- ---------------------------------------------------------------------------
create table public.document_counters (
  org_id  uuid not null references public.organizations (id) on delete cascade,
  prefix  text not null,
  year    integer not null,
  last    integer not null default 0,
  primary key (org_id, prefix, year)
);
alter table public.document_counters enable row level security;  -- no policies: functions only

create function public.next_document_number(_org uuid, _prefix text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  _year integer := extract(year from public.nairobi_today());
  _n integer;
begin
  insert into public.document_counters as c (org_id, prefix, year, last)
  values (_org, _prefix, _year, 1)
  on conflict (org_id, prefix, year) do update set last = c.last + 1
  returning last into _n;
  return format('%s-%s-%s', _prefix, _year, lpad(_n::text, 4, '0'));
end $$;
revoke execute on function public.next_document_number(uuid, text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Leases: the first month that gets a rent invoice
-- ---------------------------------------------------------------------------
-- Tenants recorded after they moved in aren't billed for the months before they were recorded
-- (arrears from before go in as a manual charge).
alter table public.leases add column billing_start date;

update public.leases
set billing_start = greatest(
  date_trunc('month', start_date)::date,
  date_trunc('month', created_at at time zone 'Africa/Nairobi')::date
);
alter table public.leases alter column billing_start set not null;

create function public.set_lease_billing_start() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.billing_start is null then
    new.billing_start := greatest(
      date_trunc('month', new.start_date)::date,
      date_trunc('month', public.nairobi_today())::date
    );
  end if;
  return new;
end $$;

create trigger leases_billing_start
  before insert on public.leases
  for each row execute function public.set_lease_billing_start();

-- ---------------------------------------------------------------------------
-- Invoices
-- ---------------------------------------------------------------------------
create table public.invoices (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references public.organizations (id) on delete cascade,
  property_id  uuid not null references public.properties (id) on delete cascade,
  lease_id     uuid not null references public.leases (id) on delete cascade,
  tenant_id    uuid not null references public.tenants (id) on delete cascade,
  number       text not null,
  period       date check (period = date_trunc('month', period)::date),  -- rent month; null for other charges
  description  text not null,
  amount       numeric(12, 2) not null check (amount > 0),
  issued_on    date not null default public.nairobi_today(),
  due_date     date not null,
  voided_at    timestamptz,
  voided_by    uuid references auth.users (id) on delete set null,
  share_token  text not null unique default public.new_share_token(),
  created_by   uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  unique (org_id, number)
);
create unique index invoices_one_per_month on public.invoices (lease_id, period) where period is not null;
create index on public.invoices (property_id);
create index on public.invoices (tenant_id);

-- ---------------------------------------------------------------------------
-- Payments
-- ---------------------------------------------------------------------------
create table public.payments (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references public.organizations (id) on delete cascade,
  property_id     uuid not null references public.properties (id) on delete cascade,
  lease_id        uuid not null references public.leases (id) on delete restrict,
  tenant_id       uuid not null references public.tenants (id) on delete restrict,
  amount          numeric(12, 2) not null check (amount > 0),
  method          public.payment_method not null,
  reference       text,   -- M-Pesa code, bank reference…
  paid_on         date not null,
  note            text,
  status          public.payment_status not null,
  receipt_number  text,   -- given when confirmed
  share_token     text not null unique default public.new_share_token(),
  recorded_by     uuid references auth.users (id) on delete set null,
  recorded_at     timestamptz not null default now(),
  reviewed_by     uuid references auth.users (id) on delete set null,
  reviewed_at     timestamptz,
  rejected_reason text,
  unique (org_id, receipt_number),
  check ((status = 'confirmed') = (receipt_number is not null))
);
-- The same M-Pesa code can't be recorded twice.
create unique index payments_mpesa_code on public.payments (org_id, upper(reference))
  where method = 'mpesa' and status <> 'rejected';
create index on public.payments (property_id);
create index on public.payments (lease_id);
create index on public.payments (tenant_id);

-- ---------------------------------------------------------------------------
-- Row-level security: reading only; every write goes through the functions below.
-- ---------------------------------------------------------------------------
alter table public.invoices enable row level security;
alter table public.payments enable row level security;

create policy "invoices: read" on public.invoices
  for select to authenticated using (
    public.is_tenant_user(tenant_id) or public.can_view_property_leases(property_id)
  );
create policy "payments: read" on public.payments
  for select to authenticated using (
    public.is_tenant_user(tenant_id) or public.can_view_property_leases(property_id)
  );
revoke insert, update, delete on public.invoices, public.payments from authenticated, anon;

-- ---------------------------------------------------------------------------
-- How much of each invoice is paid: confirmed payments cover the oldest invoices first.
-- ---------------------------------------------------------------------------
create view public.invoice_balances with (security_invoker = true) as
select
  i.id,
  i.lease_id,
  i.property_id,
  i.tenant_id,
  i.number,
  i.period,
  i.description,
  i.amount,
  i.issued_on,
  i.due_date,
  i.voided_at,
  i.share_token,
  case
    when i.voided_at is not null then 0
    else least(
      i.amount,
      greatest(
        0,
        coalesce(p.paid, 0)
          - (sum(i.amount) filter (where i.voided_at is null) over (
               partition by i.lease_id order by i.due_date, i.number
               rows between unbounded preceding and current row) - i.amount)
      )
    )
  end::numeric(12, 2) as amount_paid
from public.invoices i
left join (
  select lease_id, sum(amount) as paid from public.payments where status = 'confirmed' group by lease_id
) p on p.lease_id = i.lease_id;

revoke all on public.invoice_balances from anon;
grant select on public.invoice_balances to authenticated;

-- ---------------------------------------------------------------------------
-- Monthly rent invoices
-- ---------------------------------------------------------------------------
-- Creates any missing rent invoices up to the current month for active leases. Idempotent.
-- Run daily by pg_cron (all leases) and when a payments page opens (only leases the caller can see).
create function public.generate_rent_invoices() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  l record;
  _month date;
  _this_month date := date_trunc('month', public.nairobi_today())::date;
  _created integer := 0;
begin
  perform pg_advisory_xact_lock(hashtext('public.generate_rent_invoices'));

  for l in
    select le.*, u.property_id, p.org_id, u.label as unit_label
    from public.leases le
    join public.units u on u.id = le.unit_id
    join public.properties p on p.id = u.property_id
    where le.status = 'active'
      and le.monthly_rent > 0
      and le.billing_start <= _this_month
      and (
        auth.uid() is null  -- scheduled job
        or public.can_view_property_leases(u.property_id)
        or public.is_tenant_user(le.tenant_id)
      )
  loop
    _month := l.billing_start;
    while _month <= _this_month loop
      if not exists (select 1 from public.invoices where lease_id = l.id and period = _month) then
        insert into public.invoices
          (org_id, property_id, lease_id, tenant_id, number, period, description, amount, issued_on, due_date)
        values (
          l.org_id, l.property_id, l.id, l.tenant_id,
          public.next_document_number(l.org_id, 'INV'),
          _month,
          format('Rent for %s · Unit %s', trim(to_char(_month, 'FMMonth YYYY')), l.unit_label),
          l.monthly_rent,
          greatest(_month, l.start_date),
          _month + (l.rent_due_day - 1)
        );
        _created := _created + 1;
      end if;
      _month := (_month + interval '1 month')::date;
    end loop;
  end loop;

  return _created;
end $$;

revoke execute on function public.generate_rent_invoices() from public, anon;
grant execute on function public.generate_rent_invoices() to authenticated;

-- Run every day at 00:05 Nairobi time (21:05 UTC) if pg_cron is available.
do $$
begin
  create extension if not exists pg_cron;
  perform cron.schedule('generate-rent-invoices', '5 21 * * *', 'select public.generate_rent_invoices()');
exception when others then
  raise notice 'pg_cron not set up (%). Invoices will still be created when payment pages open.', sqlerrm;
end $$;

-- ---------------------------------------------------------------------------
-- Other charges (arrears from before, water, repairs…) and voiding
-- ---------------------------------------------------------------------------
create function public.add_charge(_lease uuid, _description text, _amount numeric, _due_date date) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  l record;
  _id uuid;
begin
  select le.id, le.tenant_id, u.property_id, p.org_id into l
  from public.leases le join public.units u on u.id = le.unit_id join public.properties p on p.id = u.property_id
  where le.id = _lease;

  if l.id is null or not public.can_manage_property(l.property_id) then
    raise exception 'Only managers can add charges.' using errcode = '42501';
  end if;
  if nullif(trim(_description), '') is null then
    raise exception 'Describe the charge, like "Water for November".';
  end if;
  if _amount is null or _amount <= 0 then
    raise exception 'Enter an amount above zero.';
  end if;

  insert into public.invoices
    (org_id, property_id, lease_id, tenant_id, number, description, amount, due_date, created_by)
  values (l.org_id, l.property_id, l.id, l.tenant_id, public.next_document_number(l.org_id, 'INV'),
          trim(_description), _amount, coalesce(_due_date, public.nairobi_today()), auth.uid())
  returning id into _id;
  return _id;
end $$;

create function public.void_invoice(_invoice uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  i public.invoices;
begin
  select * into i from public.invoices where id = _invoice;
  if i.id is null or not public.can_manage_property(i.property_id) then
    raise exception 'Only managers can cancel invoices.' using errcode = '42501';
  end if;
  if i.voided_at is not null then
    raise exception 'This invoice is already cancelled.';
  end if;
  update public.invoices set voided_at = now(), voided_by = auth.uid() where id = _invoice;
end $$;

-- ---------------------------------------------------------------------------
-- Payments: managers' entries are confirmed straight away; caretakers' wait for a manager.
-- ---------------------------------------------------------------------------
create function public.record_payment(
  _lease uuid,
  _amount numeric,
  _method public.payment_method,
  _paid_on date,
  _reference text default null,
  _note text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  l record;
  _ref text := nullif(upper(regexp_replace(coalesce(_reference, ''), '\s', '', 'g')), '');
  _confirmed boolean;
  _existing text;
  _id uuid;
begin
  select le.id, le.tenant_id, u.property_id, p.org_id into l
  from public.leases le join public.units u on u.id = le.unit_id join public.properties p on p.id = u.property_id
  where le.id = _lease;

  if l.id is null or not public.can_manage_tenancy(l.property_id) then
    raise exception 'You can''t record payments for this tenant.' using errcode = '42501';
  end if;
  if _amount is null or _amount <= 0 then
    raise exception 'Enter the amount paid.';
  end if;
  if _paid_on is null or _paid_on > public.nairobi_today() then
    raise exception 'The payment date can''t be in the future.';
  end if;
  if _method = 'mpesa' then
    if _ref is null or _ref !~ '^[A-Z0-9]{10}$' then
      raise exception 'Enter the 10-character M-Pesa code from the confirmation SMS, like SLK4H7XY2Q.';
    end if;
    select coalesce(receipt_number, 'awaiting confirmation') into _existing
    from public.payments
    where org_id = l.org_id and method = 'mpesa' and upper(reference) = _ref and status <> 'rejected';
    if found then
      raise exception 'M-Pesa code % is already recorded (%).', _ref, _existing;
    end if;
  end if;

  _confirmed := public.can_manage_property(l.property_id);

  insert into public.payments
    (org_id, property_id, lease_id, tenant_id, amount, method, reference, paid_on, note, status,
     receipt_number, recorded_by, reviewed_by, reviewed_at)
  values (
    l.org_id, l.property_id, l.id, l.tenant_id, _amount, _method, _ref, _paid_on, nullif(trim(_note), ''),
    case when _confirmed then 'confirmed' else 'pending' end::public.payment_status,
    case when _confirmed then public.next_document_number(l.org_id, 'RCT') end,
    auth.uid(),
    case when _confirmed then auth.uid() end,
    case when _confirmed then now() end
  )
  returning id into _id;
  return _id;
end $$;

create function public.review_payment(_payment uuid, _approve boolean, _reason text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare
  p public.payments;
begin
  select * into p from public.payments where id = _payment for update;
  if p.id is null or not public.can_manage_property(p.property_id) then
    raise exception 'Only managers can confirm payments.' using errcode = '42501';
  end if;
  if p.status <> 'pending' then
    raise exception 'This payment was already %.', p.status;
  end if;

  if _approve then
    update public.payments
    set status = 'confirmed', receipt_number = public.next_document_number(p.org_id, 'RCT'),
        reviewed_by = auth.uid(), reviewed_at = now()
    where id = _payment;
  else
    update public.payments
    set status = 'rejected', rejected_reason = nullif(trim(_reason), ''),
        reviewed_by = auth.uid(), reviewed_at = now()
    where id = _payment;
  end if;
end $$;

revoke execute on function public.add_charge(uuid, text, numeric, date) from public, anon;
revoke execute on function public.void_invoice(uuid) from public, anon;
revoke execute on function public.record_payment(uuid, numeric, public.payment_method, date, text, text) from public, anon;
revoke execute on function public.review_payment(uuid, boolean, text) from public, anon;
grant execute on function public.add_charge(uuid, text, numeric, date) to authenticated;
grant execute on function public.void_invoice(uuid) to authenticated;
grant execute on function public.record_payment(uuid, numeric, public.payment_method, date, text, text) to authenticated;
grant execute on function public.review_payment(uuid, boolean, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Shareable documents: anyone with the link (e.g. sent on WhatsApp) can view one invoice or receipt.
-- ---------------------------------------------------------------------------
create function public.lease_document_context(_lease uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'organization', o.name,
    'property', p.name,
    'property_location', nullif(concat_ws(', ', p.address, p.city), ''),
    'account_code', p.account_code,
    'unit', u.label,
    'tenant', t.full_name,
    'tenant_phone', t.phone,
    'balance', (
      coalesce((select sum(amount) from public.invoices where lease_id = le.id and voided_at is null), 0)
      - coalesce((select sum(amount) from public.payments where lease_id = le.id and status = 'confirmed'), 0)
    ),
    'payment_options', coalesce((
      select jsonb_agg(jsonb_build_object('kind', po.kind, 'number', po.number, 'name', po.name, 'account', po.account)
                       order by po.created_at)
      from public.payment_options po where po.property_id = p.id
    ), '[]'::jsonb)
  )
  from public.leases le
  join public.units u on u.id = le.unit_id
  join public.properties p on p.id = u.property_id
  join public.organizations o on o.id = p.org_id
  join public.tenants t on t.id = le.tenant_id
  where le.id = _lease;
$$;
revoke execute on function public.lease_document_context(uuid) from public, anon, authenticated;

create function public.get_invoice_document(_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'number', b.number,
    'description', b.description,
    'amount', b.amount,
    'amount_paid', b.amount_paid,
    'issued_on', b.issued_on,
    'due_date', b.due_date,
    'voided', b.voided_at is not null
  ) || public.lease_document_context(b.lease_id)
  from public.invoice_balances b
  where b.share_token = _token and length(_token) = 64;
$$;

create function public.get_receipt_document(_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'number', p.receipt_number,
    'amount', p.amount,
    'method', p.method,
    'reference', p.reference,
    'paid_on', p.paid_on,
    'recorded_at', p.reviewed_at
  ) || public.lease_document_context(p.lease_id)
  from public.payments p
  where p.share_token = _token and length(_token) = 64 and p.status = 'confirmed';
$$;

grant execute on function public.get_invoice_document(text) to anon, authenticated;
grant execute on function public.get_receipt_document(text) to anon, authenticated;
