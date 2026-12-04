import type { Metadata } from "next";
import Link from "next/link";
import { LuChevronRight, LuCircleAlert, LuCircleCheck, LuFileText, LuHourglass, LuInfo, LuReceipt, LuWallet } from "react-icons/lu";
import { requirePortal } from "@/lib/auth";
import { getManagedProperties } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import {
  balanceText,
  formatDate,
  kes,
  leaseBalances,
  methodLabel,
  todayInNairobi,
  type PaymentMethod,
  type PaymentStatus,
} from "@/lib/billing";
import { RecordPaymentToggle, ReviewPaymentButtons, ShareDoc } from "@/components/portal/Payments";
import { Badge, Card, cx, EmptyState, PageHeader, StatCard } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Rent & payments" };

type LeaseRow = {
  id: string;
  status: "draft" | "active" | "ended";
  monthly_rent: number;
  units: { label: string; property_id: string } | null;
  tenants: { full_name: string; phone: string | null } | null;
};
type InvoiceRow = { lease_id: string; amount: number; voided_at: string | null; period: string | null };
type PaymentRow = {
  id: string;
  lease_id: string;
  amount: number;
  method: PaymentMethod;
  reference: string | null;
  paid_on: string;
  status: PaymentStatus;
  receipt_number: string | null;
  share_token: string;
  note: string | null;
};

export default async function PaymentsPage() {
  const memberships = await requirePortal("manager");
  const properties = await getManagedProperties(memberships);
  const propertyName = new Map(properties.map((p) => [p.id, p.name]));
  const propertyIds = [...propertyName.keys()];

  if (propertyIds.length === 0) {
    return (
      <>
        <PageHeader title="Rent & payments" />
        <EmptyState icon={<LuWallet size={22} />} title="No properties yet">
          Add a property and move tenants in; their rent invoices and payments will show here.
        </EmptyState>
      </>
    );
  }

  const supabase = await createClient();
  await supabase.rpc("generate_rent_invoices");

  const [leasesRes, invoicesRes, paymentsRes, optionsRes] = await Promise.all([
    supabase
      .from("leases")
      .select("id, status, monthly_rent, units!inner(label, property_id), tenants(full_name, phone)")
      .in("units.property_id", propertyIds),
    supabase.from("invoices").select("lease_id, amount, voided_at, period").in("property_id", propertyIds),
    supabase
      .from("payments")
      .select("id, lease_id, amount, method, reference, paid_on, status, receipt_number, share_token, note")
      .in("property_id", propertyIds)
      .order("paid_on", { ascending: false })
      .order("recorded_at", { ascending: false }),
    supabase.from("payment_options").select("property_id").in("property_id", propertyIds),
  ]);
  for (const r of [leasesRes, invoicesRes, paymentsRes, optionsRes]) if (r.error) throw r.error;

  const leases = (leasesRes.data ?? []) as unknown as LeaseRow[];
  const invoices = (invoicesRes.data ?? []) as InvoiceRow[];
  const payments = (paymentsRes.data ?? []) as PaymentRow[];
  const leaseById = new Map(leases.map((l) => [l.id, l]));
  const balances = leaseBalances(invoices, payments);

  const monthStart = `${todayInNairobi().slice(0, 7)}-01`;
  const billed = invoices
    .filter((i) => !i.voided_at && i.period === monthStart)
    .reduce((s, i) => s + Number(i.amount), 0);
  const collected = payments
    .filter((p) => p.status === "confirmed" && p.paid_on >= monthStart)
    .reduce((s, p) => s + Number(p.amount), 0);
  const outstanding = [...balances.values()].filter((b) => b > 0).reduce((s, b) => s + b, 0);
  const pending = payments.filter((p) => p.status === "pending");
  const recent = payments.filter((p) => p.status === "confirmed").slice(0, 12);

  // Current tenants, plus former tenants who still owe or have credit.
  const rows = leases
    .filter((l) => l.status === "active" || Math.abs(balances.get(l.id) ?? 0) > 0)
    .map((l) => ({ lease: l, balance: balances.get(l.id) ?? 0 }))
    .sort((a, b) => b.balance - a.balance || (a.lease.tenants?.full_name ?? "").localeCompare(b.lease.tenants?.full_name ?? ""));

  const withOptions = new Set((optionsRes.data ?? []).map((o) => o.property_id as string));
  const missingOptions = properties.filter((p) => !withOptions.has(p.id));

  const who = (leaseId: string) => {
    const l = leaseById.get(leaseId);
    return {
      name: l?.tenants?.full_name ?? "Tenant",
      phone: l?.tenants?.phone ?? null,
      where: l?.units ? `${propertyName.get(l.units.property_id) ?? ""} · Unit ${l.units.label}` : "",
    };
  };

  return (
    <>
      <PageHeader title="Rent & payments" subtitle="Who owes what, and every payment with its receipt." />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Rent billed this month" icon={<LuFileText size={22} />} value={kes.format(billed)} tone="honey" />
        <StatCard label="Collected this month" icon={<LuCircleCheck size={22} />} value={kes.format(collected)} hint="confirmed payments" tone="leaf" />
        <StatCard label="Outstanding" icon={<LuCircleAlert size={22} />} value={kes.format(outstanding)} hint="owed across all tenants" tone="clay" />
        <StatCard label="Awaiting confirmation" icon={<LuHourglass size={22} />} value={pending.length} hint="recorded by caretakers" tone="honey" />
      </div>

      {missingOptions.length > 0 && (
        <div className="mb-8 flex items-start gap-3 rounded-2xl bg-honey-50 px-5 py-4 text-sm text-ink-soft">
          <LuInfo size={18} className="mt-0.5 flex-none text-honey-600" />
          <p>
            Add how tenants pay (paybill, till or bank) so it&apos;s printed on invoices:{" "}
            {missingOptions.map((p, i) => (
              <span key={p.id}>
                {i > 0 && ", "}
                <Link href={`/portal/manager/properties/${p.id}#payments`} className="font-semibold text-clay-600 hover:underline">
                  {p.name}
                </Link>
              </span>
            ))}
          </p>
        </div>
      )}

      {pending.length > 0 && (
        <Card className="mb-8">
          <h2 className="mb-1 text-lg font-semibold">Awaiting confirmation</h2>
          <p className="mb-4 text-sm text-ink-soft">
            Recorded by caretakers. Check the money arrived, then confirm to issue a receipt.
          </p>
          <ul className="-mx-2 divide-y divide-sand-100">
            {pending.map((p) => {
              const t = who(p.lease_id);
              return (
                <li key={p.id} className="flex flex-col gap-2 px-2 py-3 sm:flex-row sm:items-center sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">
                      {kes.format(Number(p.amount))} · {t.name}
                    </div>
                    <div className="text-sm text-ink-faint">
                      {t.where} · {methodLabel(p.method)}
                      {p.reference && <span className="font-mono"> {p.reference}</span>} · {formatDate(p.paid_on)}
                      {p.note && ` · ${p.note}`}
                    </div>
                  </div>
                  <ReviewPaymentButtons paymentId={p.id} />
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <Card className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Tenant balances</h2>
          <span className="text-sm text-ink-faint">{rows.filter((r) => r.balance > 0).length} owing</span>
        </div>
        {rows.length === 0 ? (
          <EmptyState icon={<LuWallet size={22} />} title="No tenants yet">
            Move tenants in on a property&apos;s units and their rent will be invoiced every month.
          </EmptyState>
        ) : (
          <ul className="-mx-2 divide-y divide-sand-100">
            {rows.map(({ lease, balance }) => (
              <li key={lease.id} className="flex flex-col gap-2 px-2 py-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Link href={`/portal/leases/${lease.id}`} className="group min-w-0 flex-1">
                    <div className="flex items-center gap-1 font-semibold group-hover:text-clay-600">
                      {lease.tenants?.full_name}
                      <LuChevronRight size={15} className="text-ink-faint" />
                    </div>
                    <div className="text-sm text-ink-faint">
                      {who(lease.id).where}
                      {lease.status === "ended" && " · moved out"}
                    </div>
                  </Link>
                  <Badge tone={balance > 0 ? "clay" : "leaf"}>{balanceText(balance)}</Badge>
                </div>
                {lease.status === "active" && (
                  <RecordPaymentToggle
                    leaseId={lease.id}
                    tenantName={lease.tenants?.full_name ?? ""}
                    tenantPhone={lease.tenants?.phone}
                    suggestedAmount={balance > 0 ? balance : Number(lease.monthly_rent)}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-semibold">Recent payments</h2>
        {recent.length === 0 ? (
          <EmptyState icon={<LuReceipt size={22} />} title="No payments yet">
            Record a payment on a tenant above; a receipt is issued straight away.
          </EmptyState>
        ) : (
          <ul className="-mx-2 divide-y divide-sand-100">
            {recent.map((p) => {
              const t = who(p.lease_id);
              return (
                <li key={p.id} className="flex flex-col gap-2 px-2 py-3 sm:flex-row sm:items-center sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">
                      {kes.format(Number(p.amount))} · {t.name}
                    </div>
                    <div className={cx("text-sm text-ink-faint")}>
                      {formatDate(p.paid_on)} · {methodLabel(p.method)}
                      {p.reference && <span className="font-mono"> {p.reference}</span>} · {p.receipt_number}
                    </div>
                  </div>
                  <ShareDoc
                    compact
                    path={`/receipt/${p.share_token}`}
                    phone={t.phone}
                    message={`Hi ${t.name.split(" ")[0]}, here is your receipt ${p.receipt_number} for ${kes.format(Number(p.amount))}:`}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
