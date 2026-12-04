import type { Metadata } from "next";
import Link from "next/link";
import { LuArrowRight, LuHouse, LuLandmark, LuPercent, LuPlus, LuUsers, LuWallet } from "react-icons/lu";
import { firstName, getProfile, requirePortal } from "@/lib/auth";
import { optionKindLabel, type PaymentOption } from "@/lib/billing";
import { formatKenyanPhone } from "@/lib/phone";
import { getManagedProperties } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import { CopyButton } from "@/components/portal/Payments";
import { PropertyList } from "@/components/portal/PropertyList";
import { buttonClass, Card, PageHeader, Panel, StatCard } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Management" };

export default async function ManagerPortal() {
  const [memberships, profile] = await Promise.all([requirePortal("manager"), getProfile()]);
  const properties = await getManagedProperties(memberships);

  const units = properties.flatMap((p) => p.units);
  const occupied = units.filter((u) => u.status === "occupied").length;
  const vacant = units.filter((u) => u.status === "vacant").length;

  // Payment options are per property; the same till used on several properties shows once.
  let paymentOptions: (PaymentOption & { id: string })[] = [];
  if (properties.length > 0) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("payment_options")
      .select("id, kind, number, name, account")
      .in("property_id", properties.map((p) => p.id))
      .order("created_at");
    if (error) throw error;
    const seen = new Set<string>();
    paymentOptions = ((data ?? []) as (PaymentOption & { id: string })[]).filter((o) => {
      const key = `${o.kind}:${o.number}:${o.account ?? ""}`;
      return seen.has(key) ? false : (seen.add(key), true);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="sm:p-7">
        <PageHeader
          title={`Habari, ${firstName(profile)} 👋`}
          subtitle="Here's how your properties are doing today."
          actions={
            <Link href="/portal/manager/properties" className={`${buttonClass.primary} px-7 py-3.5 text-base shadow-[0_10px_24px_-10px_rgba(196,85,45,0.7)]`}>
              <LuPlus size={18} /> Add property
            </Link>
          }
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Properties" value={properties.length} tone="clay" icon={<LuHouse size={26} />} />
          <StatCard
            label="Units"
            value={units.length}
            hint={`${vacant} vacant`}
            tone="clay"
            icon={<LuUsers size={26} />}
          />
          <StatCard
            label="Occupancy"
            value={units.length ? `${Math.round((occupied / units.length) * 100)}%` : "—"}
            hint={`${occupied} of ${units.length} occupied`}
            tone="clay"
            icon={<LuPercent size={26} />}
          />
        </div>
      </Card>

      <Panel
        title="Your properties"
        action={
          properties.length > 0 && (
            <Link
              href="/portal/manager/properties"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-clay-600 hover:text-clay-700"
            >
              View all <LuArrowRight size={16} />
            </Link>
          )
        }
      >
        <PropertyList
          properties={properties}
          hrefBase="/portal/manager/properties"
          emptyTitle="No properties yet"
          emptyText="Use “Add property” to create your first one, then add its units."
        />
      </Panel>

      {properties.length > 0 && (
        <Card className="sm:p-7">
          <h2 className="text-xl font-semibold tracking-tight">How tenants pay</h2>
          <p className="mt-1.5 text-[15px] text-ink-soft">
            The landlord&apos;s or your paybill, till or bank account. It&apos;s printed on every invoice. Cash is always
            accepted and recorded on the tenant.
          </p>

          {paymentOptions.length > 0 ? (
            <ul className="mt-5 flex flex-col gap-2.5">
              {paymentOptions.map((o) => (
                <li key={o.id} className="flex items-center gap-4 rounded-2xl bg-clay-50/80 px-4 py-3 sm:px-5">
                  <span className="grid size-9 flex-none place-items-center rounded-lg bg-clay-500 text-white shadow-sm">
                    {o.kind === "bank" ? <LuLandmark size={18} /> : <LuWallet size={18} />}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-0">
                    <span className="font-semibold sm:w-44 sm:flex-none sm:pr-4 lg:w-48">{optionKindLabel(o.kind)}</span>
                    <span className="min-w-0 text-sm sm:border-l sm:border-clay-100 sm:pl-4">
                      {o.name && <span className="block truncate text-ink-faint">{o.name}</span>}
                      <span className="block truncate font-medium">{optionDetail(o)}</span>
                    </span>
                  </div>
                  <CopyButton value={o.number} label={`Copy ${optionKindLabel(o.kind)} number`} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-2xl border border-dashed border-sand-300 bg-sand-100/50 px-5 py-4 text-sm text-ink-soft">
              No payment details yet. Add the paybill, till or account tenants pay to.
            </p>
          )}

          <Link
            href={`/portal/manager/properties/${properties[0].id}#payments`}
            className={`${buttonClass.primary} mt-5 shadow-[0_10px_24px_-12px_rgba(196,85,45,0.7)]`}
          >
            <LuPlus size={16} /> Add payment option
          </Link>
        </Card>
      )}
    </div>
  );
}

/** "Till Number 1689949" style line for one payment option. */
function optionDetail(o: PaymentOption) {
  switch (o.kind) {
    case "mpesa_paybill":
      return `Paybill ${o.number} · Account ${o.account || "unit number"}`;
    case "mpesa_till":
      return `Till Number ${o.number}`;
    case "mpesa_phone":
      return `Send Money to ${formatKenyanPhone(o.number)}`;
    case "bank":
      return `Account ${o.number}${o.account ? ` · Ref ${o.account}` : ""}`;
  }
}
