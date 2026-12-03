import type { Metadata } from "next";
import { LuCalendarDays, LuHouse, LuMapPin } from "react-icons/lu";
import { firstName, getProfile, requirePortal, requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Badge, Card, EmptyState, PageHeader } from "@/components/portal/ui";

export const metadata: Metadata = { title: "My home" };

type LeaseRow = {
  id: string;
  start_date: string;
  end_date: string | null;
  monthly_rent: number;
  deposit: number;
  rent_due_day: number;
  status: "draft" | "active" | "ended";
  units: { label: string; properties: { name: string; city: string | null } | null } | null;
};

const kes = new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", year: "numeric" });
const STATUS_TONE = { active: "leaf", draft: "honey", ended: "sand" } as const;

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export default async function TenantPortal() {
  const [, profile, user] = await Promise.all([requirePortal("tenant"), getProfile(), requireUser()]);
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("leases")
    .select(
      "id, start_date, end_date, monthly_rent, deposit, rent_due_day, status, " +
        "units(label, properties(name, city)), tenants!inner(user_id)",
    )
    // Leases of the tenant records linked to this account.
    .eq("tenants.user_id", user.id)
    .order("start_date", { ascending: false });
  if (error) throw error;
  const leases = (data ?? []) as unknown as LeaseRow[];

  return (
    <>
      <PageHeader title={`Habari, ${firstName(profile)} 👋`} subtitle="Everything about your home in one place." />

      {leases.length === 0 && (
        <EmptyState icon={<LuHouse size={22} />} title="Your lease isn't set up yet">
          It will appear here as soon as your property manager adds it.
        </EmptyState>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {leases.map((l) => (
          <Card key={l.id} className="flex flex-col gap-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="grid size-12 flex-none place-items-center rounded-2xl bg-clay-50 text-clay-500">
                  <LuHouse size={22} />
                </span>
                <div>
                  <h2 className="text-lg font-semibold">
                    {l.units?.properties?.name} · Unit {l.units?.label}
                  </h2>
                  {l.units?.properties?.city && (
                    <p className="flex items-center gap-1 text-sm text-ink-faint">
                      <LuMapPin size={13} /> {l.units.properties.city}
                    </p>
                  )}
                </div>
              </div>
              <Badge tone={STATUS_TONE[l.status]}>{l.status}</Badge>
            </div>

            <div className="rounded-2xl bg-sand-100 p-5">
              <div className="text-sm text-ink-soft">Monthly rent</div>
              <div className="mt-1 text-3xl font-semibold tracking-tight">{kes.format(l.monthly_rent)}</div>
              <div className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft">
                <LuCalendarDays size={15} /> Due on the {ordinal(l.rent_due_day)} of every month
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-ink-faint">Deposit held</dt>
                <dd className="font-semibold">{kes.format(l.deposit)}</dd>
              </div>
              <div>
                <dt className="text-ink-faint">Lease term</dt>
                <dd className="font-semibold">
                  {date.format(new Date(l.start_date))} – {l.end_date ? date.format(new Date(l.end_date)) : "ongoing"}
                </dd>
              </div>
            </dl>
          </Card>
        ))}
      </div>
    </>
  );
}
