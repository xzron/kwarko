import type { Metadata } from "next";
import { LuExternalLink, LuReceipt, LuWallet } from "react-icons/lu";
import { requirePortal, requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  balanceText,
  formatDate,
  INVOICE_STATE,
  invoiceState,
  kes,
  methodLabel,
  PAYMENT_STATUS,
  unitAccountNumber,
  type PaymentMethod,
  type PaymentOption,
  type PaymentStatus,
} from "@/lib/billing";
import { PaymentOptionLines } from "@/components/portal/Payments";
import { Badge, Card, cx, EmptyState, PageHeader } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Pay rent" };

type LeaseRow = {
  id: string;
  status: "draft" | "active" | "ended";
  monthly_rent: number;
  units: { label: string; property_id: string; properties: { name: string; account_code: string | null } | null } | null;
};
type InvoiceRow = {
  id: string;
  lease_id: string;
  number: string;
  description: string;
  amount: number;
  amount_paid: number;
  due_date: string;
  voided_at: string | null;
  share_token: string;
};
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
};

const docLink = "inline-flex items-center gap-1 text-xs font-semibold text-clay-600 hover:text-clay-700";

export default async function PayRentPage() {
  const [, user] = await Promise.all([requirePortal("tenant"), requireUser()]);
  const supabase = await createClient();
  await supabase.rpc("generate_rent_invoices");

  const { data, error } = await supabase
    .from("leases")
    .select("id, status, monthly_rent, units(label, property_id, properties(name, account_code)), tenants!inner(user_id)")
    .eq("tenants.user_id", user.id)
    .order("start_date", { ascending: false });
  if (error) throw error;
  const leases = (data ?? []) as unknown as LeaseRow[];
  const leaseIds = leases.map((l) => l.id);
  const propertyIds = [...new Set(leases.flatMap((l) => (l.units ? [l.units.property_id] : [])))];

  const [invoicesRes, paymentsRes, optionsRes] = leaseIds.length
    ? await Promise.all([
        supabase
          .from("invoice_balances")
          .select("id, lease_id, number, description, amount, amount_paid, due_date, voided_at, share_token")
          .in("lease_id", leaseIds)
          .order("due_date", { ascending: false }),
        supabase
          .from("payments")
          .select("id, lease_id, amount, method, reference, paid_on, status, receipt_number, share_token")
          .in("lease_id", leaseIds)
          .neq("status", "rejected")
          .order("paid_on", { ascending: false }),
        supabase
          .from("payment_options")
          .select("property_id, kind, number, name, account")
          .in("property_id", propertyIds)
          .order("created_at"),
      ])
    : [{ data: [], error: null }, { data: [], error: null }, { data: [], error: null }];
  for (const r of [invoicesRes, paymentsRes, optionsRes]) if (r.error) throw r.error;

  const invoices = ((invoicesRes.data ?? []) as InvoiceRow[]).map((i) => ({
    ...i,
    amount: Number(i.amount),
    amount_paid: Number(i.amount_paid),
  }));
  const payments = ((paymentsRes.data ?? []) as PaymentRow[]).map((p) => ({ ...p, amount: Number(p.amount) }));
  const options = (optionsRes.data ?? []) as (PaymentOption & { property_id: string })[];

  if (leases.length === 0) {
    return (
      <>
        <PageHeader title="Pay rent" />
        <EmptyState icon={<LuWallet size={22} />} title="Nothing to pay yet">
          Your invoices and receipts will show here once your property manager sets up your lease.
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Pay rent" subtitle="What you owe, how to pay, and all your receipts." />

      <div className="flex flex-col gap-10">
        {leases.map((lease) => {
          const mine = invoices.filter((i) => i.lease_id === lease.id);
          const paid = payments.filter((p) => p.lease_id === lease.id);
          const balance =
            mine.filter((i) => !i.voided_at).reduce((s, i) => s + i.amount, 0) -
            paid.filter((p) => p.status === "confirmed").reduce((s, p) => s + p.amount, 0);
          const account = unitAccountNumber(lease.units?.properties?.account_code, lease.units?.label ?? "");
          const ways = options.filter((o) => o.property_id === lease.units?.property_id);
          const open = mine.filter((i) => ["due", "partial", "overdue"].includes(invoiceState(i)));

          return (
            <section key={lease.id} className="flex flex-col gap-4">
              {leases.length > 1 && (
                <h2 className="text-lg font-semibold">
                  {lease.units?.properties?.name} · Unit {lease.units?.label}
                </h2>
              )}

              <div className="grid gap-4 lg:grid-cols-2">
                <Card className={cx(balance > 0 ? "bg-clay-50/60" : "bg-leaf-50/60")}>
                  <div className="text-sm font-medium text-ink-soft">Your balance</div>
                  <div
                    className={cx(
                      "mt-2 text-4xl font-semibold tracking-tight",
                      balance > 0 ? "text-clay-700" : "text-leaf-600",
                    )}
                  >
                    {balance > 0 ? kes.format(balance) : balanceText(balance)}
                  </div>
                  <div className="mt-1 text-sm text-ink-soft">
                    {balance > 0
                      ? open.length
                        ? `${open.length} unpaid invoice${open.length > 1 ? "s" : ""}`
                        : "Outstanding"
                      : `Rent is ${kes.format(Number(lease.monthly_rent))} a month`}
                  </div>
                </Card>

                <Card>
                  <div className="mb-3 text-sm font-medium text-ink-soft">How to pay</div>
                  {ways.length ? (
                    <div className="flex flex-col gap-4">
                      {ways.map((o, i) => (
                        <PaymentOptionLines key={i} option={o} accountNumber={account} />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-ink-soft">Ask your property manager or caretaker how to pay.</p>
                  )}
                  <p className="mt-4 text-xs text-ink-faint">
                    Payments show here once your manager records them. Paying online from here is coming soon.
                  </p>
                </Card>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                  <h3 className="mb-3 font-semibold">Invoices</h3>
                  {mine.length === 0 ? (
                    <p className="text-sm text-ink-faint">No invoices yet.</p>
                  ) : (
                    <ul className="divide-y divide-sand-100">
                      {mine.map((i) => {
                        const state = invoiceState(i);
                        return (
                          <li key={i.id} className="flex items-center gap-3 py-3">
                            <div className="min-w-0 flex-1">
                              <div className={cx("truncate text-sm font-semibold", state === "void" && "line-through text-ink-faint")}>
                                {i.description}
                              </div>
                              <div className="text-xs text-ink-faint">
                                {kes.format(i.amount)} · due {formatDate(i.due_date)}
                              </div>
                            </div>
                            <Badge tone={INVOICE_STATE[state].tone}>{INVOICE_STATE[state].label}</Badge>
                            {state !== "void" && (
                              <a href={`/invoice/${i.share_token}`} target="_blank" rel="noopener" className={docLink}>
                                View <LuExternalLink size={12} />
                              </a>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </Card>

                <Card>
                  <h3 className="mb-3 font-semibold">Payments & receipts</h3>
                  {paid.length === 0 ? (
                    <EmptyState icon={<LuReceipt size={20} />} title="No payments yet" />
                  ) : (
                    <ul className="divide-y divide-sand-100">
                      {paid.map((p) => (
                        <li key={p.id} className="flex items-center gap-3 py-3">
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold">{kes.format(p.amount)}</div>
                            <div className="text-xs text-ink-faint">
                              {formatDate(p.paid_on)} · {methodLabel(p.method)}
                              {p.reference && <span className="font-mono"> {p.reference}</span>}
                            </div>
                          </div>
                          {p.status === "confirmed" ? (
                            <a href={`/receipt/${p.share_token}`} target="_blank" rel="noopener" className={docLink}>
                              Receipt <LuExternalLink size={12} />
                            </a>
                          ) : (
                            <Badge tone={PAYMENT_STATUS[p.status].tone}>{PAYMENT_STATUS[p.status].label}</Badge>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
