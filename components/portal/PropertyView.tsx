import Link from "next/link";
import { notFound } from "next/navigation";
import { LuArrowLeft, LuDoorOpen, LuMapPin, LuPercent, LuReceipt, LuWallet } from "react-icons/lu";
import type { Membership } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { UnitType } from "@/lib/units";
import { leaseBalances, unitAccountNumber, type PaymentOption, type PaymentStatus } from "@/lib/billing";
import { AddUnitsForm, PropertyDetailsForm, UnitRow, type UnitStatus } from "./PropertyForms";
import { PaymentOptionsPanel } from "./Payments";
import { PeoplePanel, type ActiveLease, type Member, type PendingInvite, type Person } from "./Tenancy";
import { Card, EmptyState, StatCard } from "./ui";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const kes = new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 });

type TenantQuery = {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  id_number: string | null;
  user_id: string | null;
};
type PropertyQuery = {
  id: string;
  org_id: string;
  name: string;
  city: string | null;
  address: string | null;
  account_code: string | null;
  organizations: { name: string } | null;
  units: {
    id: string;
    label: string;
    unit_type: UnitType;
    monthly_rent: number | null;
    status: UnitStatus;
    leases: { id: string; status: string; start_date: string; monthly_rent: number; tenants: TenantQuery | null }[];
  }[];
};

/** Fetches a property the user can see (RLS returns nothing otherwise). */
export async function getPropertyName(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("properties").select("name").eq("id", id).maybeSingle();
  return (data?.name as string | undefined) ?? null;
}

async function getProperty(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("properties")
    .select(
      "id, org_id, name, city, address, account_code, organizations(name), " +
        "units(id, label, unit_type, monthly_rent, status, " +
        "leases(id, status, start_date, monthly_rent, tenants(id, full_name, phone, email, id_number, user_id)))",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as unknown as PropertyQuery | null;
}

/** Lease balances and the property's payment options. Creates any due rent invoices first. */
async function getMoney(propertyId: string) {
  const supabase = await createClient();
  await supabase.rpc("generate_rent_invoices");
  const [invoices, payments, options] = await Promise.all([
    supabase.from("invoices").select("lease_id, amount, voided_at").eq("property_id", propertyId),
    supabase.from("payments").select("lease_id, amount, status").eq("property_id", propertyId),
    supabase
      .from("payment_options")
      .select("id, kind, number, name, account")
      .eq("property_id", propertyId)
      .order("created_at"),
  ]);
  for (const r of [invoices, payments, options]) if (r.error) throw r.error;
  return {
    balances: leaseBalances(
      (invoices.data ?? []) as { lease_id: string; amount: number; voided_at: string | null }[],
      (payments.data ?? []) as { lease_id: string; amount: number; status: PaymentStatus }[],
    ),
    options: (options.data ?? []) as (PaymentOption & { id: string })[],
  };
}

/** Landlords / caretakers / managers of the property, and pending invites (staff and tenant portal). */
async function getPeople(propertyId: string, withStaff: boolean) {
  const supabase = await createClient();
  const [memberships, invitations] = await Promise.all([
    withStaff
      ? supabase.from("memberships").select("id, user_id, role").eq("property_id", propertyId).neq("role", "tenant")
      : Promise.resolve({ data: [], error: null }),
    supabase
      .from("invitations")
      .select("id, email, full_name, role, tenant_id, created_at")
      .eq("property_id", propertyId)
      .is("accepted_at", null)
      .order("created_at"),
  ]);
  if (memberships.error) throw memberships.error;
  if (invitations.error) throw invitations.error;

  const userIds = [...new Set((memberships.data ?? []).map((m) => m.user_id as string))];
  const { data: profiles, error } = userIds.length
    ? await supabase.from("profiles").select("id, full_name, email, phone").in("id", userIds)
    : { data: [], error: null };
  if (error) throw error;
  const people = new Map<string, Person>(
    (profiles ?? []).map((p) => [p.id as string, { name: p.full_name ?? "", email: p.email ?? "", phone: p.phone ?? null }]),
  );

  const invites = (invitations.data ?? []) as (PendingInvite & { tenant_id: string | null })[];
  return {
    staff: (memberships.data ?? []).map((m) => ({
      id: m.id,
      role: m.role,
      person: people.get(m.user_id) ?? { name: "", email: "Unknown user", phone: null },
    })) as Member[],
    staffInvites: invites.filter((i) => !i.tenant_id && i.role !== "tenant"),
    tenantInvites: new Map(invites.filter((i) => i.tenant_id).map((i) => [i.tenant_id!, { id: i.id, email: i.email }])),
  };
}

/**
 * A property's page. Managers manage everything; caretakers see units and handle
 * move-ins / move-outs only.
 */
export async function PropertyView({ id, mode, memberships, backHref }: {
  id: string;
  mode: "manager" | "caretaker";
  memberships: Membership[];
  backHref: string;
}) {
  const property = await getProperty(id);
  if (!property) notFound();

  const isManager = mode === "manager";
  const canAddManagers = memberships.some((m) => m.role === "admin" && m.org_id === property.org_id);
  const [people, money] = await Promise.all([getPeople(property.id, isManager), getMoney(property.id)]);

  const units = property.units
    .map((u) => {
      const active = u.leases.find((l) => l.status === "active");
      const t = active?.tenants;
      const lease: ActiveLease | undefined =
        active && t
          ? {
              id: active.id,
              start_date: active.start_date,
              monthly_rent: Number(active.monthly_rent),
              balance: money.balances.get(active.id) ?? 0,
              tenant: {
                id: t.id,
                name: t.full_name,
                phone: t.phone,
                email: t.email,
                idNumber: t.id_number,
                hasPortal: Boolean(t.user_id),
                portalInvite: people.tenantInvites.get(t.id) ?? null,
              },
            }
          : undefined;
      return { ...u, monthly_rent: u.monthly_rent == null ? null : Number(u.monthly_rent), lease };
    })
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));

  const occupied = units.filter((u) => u.status === "occupied");
  const vacant = units.filter((u) => u.status === "vacant").length;
  const rentRoll = units.reduce((sum, u) => sum + (u.monthly_rent ?? 0), 0);
  // Rent actually agreed on active leases (falls back to the unit's listed rent).
  const collectable = occupied.reduce((sum, u) => sum + (u.lease?.monthly_rent ?? u.monthly_rent ?? 0), 0);
  const location = [property.address, property.city].filter(Boolean).join(", ");

  return (
    <>
      <Link href={backHref} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-clay-600">
        <LuArrowLeft size={16} /> {isManager ? "All properties" : "My properties"}
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{property.name}</h1>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <LuMapPin size={15} /> {location || "No address yet"}
          </span>
          {property.organizations?.name && <span className="text-ink-faint">· {property.organizations.name}</span>}
        </p>
      </div>

      <div className={`mb-8 grid gap-4 sm:grid-cols-2 ${isManager ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        <StatCard label="Units" icon={<LuDoorOpen size={22} />} value={units.length} hint={`${vacant} vacant`} tone="honey" />
        <StatCard
          label="Occupancy" icon={<LuPercent size={22} />}
          value={units.length ? `${Math.round((occupied.length / units.length) * 100)}%` : "—"}
          hint={`${occupied.length} of ${units.length} occupied`}
          tone="leaf"
        />
        <StatCard label="Rent from occupied" icon={<LuWallet size={22} />} value={kes.format(collectable)} hint="per month" tone="leaf" />
        {isManager && <StatCard label="Full rent roll" icon={<LuReceipt size={22} />} value={kes.format(rentRoll)} hint="if every unit is let" tone="clay" />}
      </div>

      {isManager && (
        <Card className="mb-8">
          <h2 className="mb-4 text-lg font-semibold">Add units</h2>
          <AddUnitsForm propertyId={property.id} />
        </Card>
      )}

      <Card className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Units</h2>
          <span className="text-sm text-ink-faint">{units.length} total</span>
        </div>
        {units.length === 0 ? (
          <EmptyState icon={<LuDoorOpen size={22} />} title="No units yet">
            {isManager
              ? "Add the units in this property above — one at a time, or a whole floor with a range like A1-A12."
              : "Your property manager hasn't added the units for this property yet."}
          </EmptyState>
        ) : (
          <ul className="-mx-4 flex flex-col divide-y divide-sand-100">
            {units.map((u) => (
              <UnitRow key={u.id} unit={u} propertyId={property.id} lease={u.lease} canEditUnits={isManager} />
            ))}
          </ul>
        )}
      </Card>

      {isManager && (
        <>
          <Card className="mb-8">
            <h2 className="text-lg font-semibold">People</h2>
            <p className="mb-4 mt-1 text-sm text-ink-soft">
              Landlords and caretakers get their own portal for this property. Tenants are moved in on their unit above.
            </p>
            <PeoplePanel
              propertyId={property.id}
              members={people.staff}
              invites={people.staffInvites}
              canAddManagers={canAddManagers}
            />
          </Card>

          <Card className="mb-8">
            <h2 id="payments" className="scroll-mt-24 text-lg font-semibold">
              How tenants pay
            </h2>
            <p className="mb-4 mt-1 text-sm text-ink-soft">
              The landlord&apos;s or your paybill, till or bank account. It&apos;s printed on every invoice. Cash is
              always accepted and recorded on the tenant.
            </p>
            <PaymentOptionsPanel
              propertyId={property.id}
              options={money.options}
              exampleAccount={units[0] ? unitAccountNumber(property.account_code, units[0].label) : null}
            />
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-semibold">Property details</h2>
            <PropertyDetailsForm property={property} />
          </Card>
        </>
      )}
    </>
  );
}
