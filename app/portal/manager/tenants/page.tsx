import { LuSmartphone, LuUsers, LuWallet } from "react-icons/lu";
import type { Metadata } from "next";
import Link from "next/link";
import { requirePortal } from "@/lib/auth";
import { getManagedProperties } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import { TenantDirectory, type TenantRow } from "@/components/portal/TenantDirectory";
import { cx, PageHeader, StatCard } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Tenants" };

type View = "current" | "past";
type Props = { searchParams: Promise<{ view?: string }> };

const kes = new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 });

type LeaseQueryRow = {
  id: string;
  status: "draft" | "active" | "ended";
  start_date: string;
  end_date: string | null;
  monthly_rent: number;
  units: { id: string; label: string; property_id: string } | null;
  tenants: { id: string; full_name: string; phone: string | null; email: string | null; user_id: string | null } | null;
};

export default async function TenantsPage({ searchParams }: Props) {
  const view: View = (await searchParams).view === "past" ? "past" : "current";
  const memberships = await requirePortal("manager");
  const properties = await getManagedProperties(memberships);
  const propertyName = new Map(properties.map((p) => [p.id, p.name]));
  const propertyIds = [...propertyName.keys()];

  const supabase = await createClient();
  const { data, error } = propertyIds.length
    ? await supabase
        .from("leases")
        .select(
          "id, status, start_date, end_date, monthly_rent, " +
            "units!inner(id, label, property_id), tenants(id, full_name, phone, email, user_id)",
        )
        .in("units.property_id", propertyIds)
        .order("start_date", { ascending: false })
    : { data: [], error: null };
  if (error) throw error;
  const leases = (data ?? []) as unknown as LeaseQueryRow[];

  const toRow = (l: LeaseQueryRow): TenantRow => ({
    key: l.id,
    name: l.tenants?.full_name ?? "",
    email: l.tenants?.email ?? "",
    phone: l.tenants?.phone ?? null,
    hasPortal: Boolean(l.tenants?.user_id),
    propertyId: l.units?.property_id ?? "",
    propertyName: propertyName.get(l.units?.property_id ?? "") ?? "—",
    unitLabel: l.units?.label ?? "—",
    monthlyRent: Number(l.monthly_rent),
    startDate: l.start_date,
    endDate: l.end_date,
    state: l.status === "ended" ? "ended" : "active",
  });

  const current = leases.filter((l) => l.status !== "ended").map(toRow);
  const past = leases.filter((l) => l.status === "ended").map(toRow);
  const monthlyRent = current.reduce((sum, t) => sum + (t.monthlyRent ?? 0), 0);
  const onPortal = current.filter((t) => t.hasPortal).length;
  const rows = view === "past" ? past : current;

  return (
    <>
      <PageHeader title="Tenants" subtitle="Everyone renting in your properties." />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="Current tenants" icon={<LuUsers size={22} />} value={current.length} tone="leaf" />
        <StatCard
          label="Using the tenant portal" icon={<LuSmartphone size={22} />}
          value={onPortal}
          hint={`of ${current.length} current tenants`}
          tone="honey"
        />
        <StatCard label="Monthly rent" icon={<LuWallet size={22} />} value={kes.format(monthlyRent)} hint="from current leases" tone="clay" />
      </div>

      <div className="mb-4 inline-flex gap-1 rounded-2xl bg-sand-100 p-1">
        {(
          [
            ["current", `Current (${current.length})`],
            ["past", `Past (${past.length})`],
          ] as const
        ).map(([v, label]) => (
          <Link
            key={v}
            href={v === "current" ? "/portal/manager/tenants" : "/portal/manager/tenants?view=past"}
            aria-current={view === v ? "page" : undefined}
            className={cx(
              "rounded-xl px-4 py-1.5 text-sm font-semibold transition",
              view === v ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink",
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      <TenantDirectory
        rows={rows}
        emptyTitle={view === "past" ? "No past tenants" : "No tenants yet"}
        emptyText={
          view === "past"
            ? "Tenants whose leases have ended will show here."
            : "Open a property and use “Move in a tenant” on a vacant unit."
        }
      />
    </>
  );
}
