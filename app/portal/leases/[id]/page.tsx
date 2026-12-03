import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LuArrowLeft, LuFileText, LuMail, LuPhone, LuReceipt } from "react-icons/lu";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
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
  type PaymentStatus,
} from "@/lib/billing";
import { formatKenyanPhone } from "@/lib/phone";
import {
  AddChargeForm,
  RecordPaymentToggle,
  ReviewPaymentButtons,
  ShareDoc,
  VoidInvoiceButton,
} from "@/components/portal/Payments";
import { Badge, Card, cx, EmptyState } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Tenant statement" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type LeaseQuery = {
  id: string;
  status: "draft" | "active" | "ended";
  start_date: string;
  end_date: string | null;
  monthly_rent: number;
  rent_due_day: number;
  units: { label: string; property_id: string; properties: { name: string; account_code: string | null } | null } | null;
  tenants: { full_name: string; phone: string | null; email: string | null } | null;
};
type InvoiceRow = {
  id: string;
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
  amount: number;
  method: PaymentMethod;
  reference: string | null;
  paid_on: string;
  note: string | null;
  status: PaymentStatus;
  receipt_number: string | null;
  share_token: string;
  rejected_reason: string | null;
};

type Props = { params: Promise<{ id: string }> };

export default async function LeaseStatementPage({ params }: Props) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  await requireUser();
  const supabase = await createClient();

  // Make sure this month's rent invoice exists before showing the statement.
  await supabase.rpc("generate_rent_invoices");

  const { data, error } = await supabase
    .from("leases")
    .select(
      "id, status, start_date, end_date, monthly_rent, rent_due_day, " +
        "units(label, property_id, properties(name, account_code)), tenants(full_name, phone, email)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  const lease = data as unknown as LeaseQuery | null;
  if (!lease?.units || !lease.tenants) notFound();

  const propertyId = lease.units.property_id;
  const [rolesRes, invoicesRes, paymentsRes] = await Promise.all([
    supabase.rpc("property_roles", { _property: propertyId }),
    supabase
      .from("invoice_balances")
      .select("id, number, description, amount, amount_paid, due_date, voided_at, share_token")
      .eq("lease_id", id)
      .order("due_date", { ascending: false })
      .order("number", { ascending: false }),
    supabase
      .from("payments")
      .select("id, amount, method, reference, paid_on, note, status, receipt_number, share_token, rejected_reason")
      .eq("lease_id", id)
      .order("paid_on", { ascending: false })
      .order("recorded_at", { ascending: false }),
  ]);
  if (invoicesRes.error) throw invoicesRes.error;
  if (paymentsRes.error) throw paymentsRes.error;

  const roles = (rolesRes.data ?? []) as string[];
  if (!roles.some((r) => r !== "tenant")) redirect("/portal/tenant/pay");
  const isManager = roles.includes("admin") || roles.includes("manager");
  const canRecord = isManager || roles.includes("caretaker");

  const invoices = (invoicesRes.data ?? []).map((i) => ({
    ...i,
    amount: Number(i.amount),
    amount_paid: Number(i.amount_paid),
  })) as InvoiceRow[];
  const payments = (paymentsRes.data ?? []).map((p) => ({ ...p, amount: Number(p.amount) })) as PaymentRow[];

  const invoiced = invoices.filter((i) => !i.voided_at).reduce((s, i) => s + i.amount, 0);
  const paid = payments.filter((p) => p.status === "confirmed").reduce((s, p) => s + p.amount, 0);
  const balance = invoiced - paid;
  const pendingCount = payments.filter((p) => p.status === "pending").length;

  const tenant = lease.tenants;
  const first = tenant.full_name.split(" ")[0];
  const propertyName = lease.units.properties?.name ?? "";
  const account = unitAccountNumber(lease.units.properties?.account_code, lease.units.label);
  const backHref = isManager
    ? `/portal/manager/properties/${propertyId}`
    : roles.includes("caretaker")
      ? `/portal/caretaker/properties/${propertyId}`
      : "/portal/landlord";

  return (
    <>
      <Link href={backHref} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-clay-600">
        <LuArrowLeft size={16} /> {propertyName}
      </Link>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{tenant.full_name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-soft">
            <span>
              Unit {lease.units.label} · {propertyName}
            </span>
            {tenant.phone && (
              <a href={`tel:${tenant.phone}`} className="inline-flex items-center gap-1 hover:text-clay-600">
                <LuPhone size={14} /> {formatKenyanPhone(tenant.phone)}
              </a>
            )}
            {tenant.email && (
              <span className="inline-flex items-center gap-1">
                <LuMail size={14} /> {tenant.email}
              </span>
            )}
            {lease.status === "ended" && <Badge tone="sand">Moved out {formatDate(lease.end_date)}</Badge>}
          </p>
        </div>
      </div>

      <div className="mb-8 grid gap-4 lg:grid-cols-[1fr_2fr]">
        <Card className={cx(balance > 0 ? "bg-clay-50/60" : "bg-leaf-50/60")}>
          <div className="text-sm font-medium text-ink-soft">Balance</div>
          <div className={cx("mt-2 text-3xl font-semibold tracking-tight", balance > 0 ? "text-clay-700" : "text-leaf-600")}>
            {balanceText(balance)}
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-ink-faint">Rent</dt>
              <dd className="font-semibold">{kes.format(Number(lease.monthly_rent))} / month</dd>
            </div>
            <div>
              <dt className="text-ink-faint">Paybill account</dt>
              <dd className="font-semibold">{account}</dd>
            </div>
          </dl>
          {pendingCount > 0 && (
            <p className="mt-4 rounded-2xl bg-honey-50 px-3 py-2 text-sm text-honey-600">
              {pendingCount} payment{pendingCount > 1 ? "s" : ""} awaiting confirmation (not in the balance yet).
            </p>
          )}
        </Card>

        {canRecord && (
          <Card className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">Record a payment</h2>
            <RecordPaymentToggle
              leaseId={lease.id}
              tenantName={tenant.full_name}
              tenantPhone={tenant.phone}
              suggestedAmount={balance > 0 ? balance : Number(lease.monthly_rent)}
              needsApproval={!isManager}
              label="Record cash, M-Pesa or bank payment"
            />
            {isManager && <AddChargeForm leaseId={lease.id} />}
          </Card>
        )}
      </div>

      <Card className="mb-8">
        <h2 className="mb-4 text-lg font-semibold">Payments</h2>
        {payments.length === 0 ? (
          <EmptyState icon={<LuReceipt size={22} />} title="No payments yet">
            Payments you record show here, each with a receipt you can share.
          </EmptyState>
        ) : (
          <ul className="-mx-2 divide-y divide-sand-100">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 px-2 py-3 sm:flex-row sm:items-center sm:gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{kes.format(p.amount)}</span>
                    <span className="text-sm text-ink-soft">
                      {methodLabel(p.method)}
                      {p.reference && <span className="font-mono"> · {p.reference}</span>}
                    </span>
                    <Badge tone={PAYMENT_STATUS[p.status].tone}>{PAYMENT_STATUS[p.status].label}</Badge>
                  </div>
                  <div className="text-sm text-ink-faint">
                    {formatDate(p.paid_on)}
                    {p.receipt_number && ` · Receipt ${p.receipt_number}`}
                    {p.note && ` · ${p.note}`}
                    {p.rejected_reason && ` · ${p.rejected_reason}`}
                  </div>
                </div>
                {p.status === "confirmed" && (
                  <ShareDoc
                    compact
                    path={`/receipt/${p.share_token}`}
                    phone={tenant.phone}
                    message={`Hi ${first}, here is your receipt ${p.receipt_number} for ${kes.format(p.amount)}:`}
                  />
                )}
                {p.status === "pending" && isManager && <ReviewPaymentButtons paymentId={p.id} />}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-1 text-lg font-semibold">Invoices</h2>
        <p className="mb-4 text-sm text-ink-soft">
          Rent invoices are created automatically each month. Payments clear the oldest invoices first.
        </p>
        {invoices.length === 0 ? (
          <EmptyState icon={<LuFileText size={22} />} title="No invoices yet">
            The first rent invoice appears in the month billing starts.
          </EmptyState>
        ) : (
          <ul className="-mx-2 divide-y divide-sand-100">
            {invoices.map((i) => {
              const state = invoiceState(i);
              return (
                <li key={i.id} className="flex flex-col gap-2 px-2 py-3 sm:flex-row sm:items-center sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <div className={cx("font-semibold", state === "void" && "text-ink-faint line-through")}>
                      {i.description}
                    </div>
                    <div className="text-sm text-ink-faint">
                      {i.number} · due {formatDate(i.due_date)}
                    </div>
                  </div>
                  <div className="text-sm sm:w-36 sm:text-right">
                    <div className="font-semibold">{kes.format(i.amount)}</div>
                    {state === "partial" || (state === "overdue" && i.amount_paid > 0) ? (
                      <div className="text-ink-faint">{kes.format(i.amount - i.amount_paid)} left</div>
                    ) : null}
                  </div>
                  <div className="sm:w-28">
                    <Badge tone={INVOICE_STATE[state].tone}>{INVOICE_STATE[state].label}</Badge>
                  </div>
                  {state !== "void" && (
                    <div className="flex items-center gap-1">
                      <ShareDoc
                        compact
                        path={`/invoice/${i.share_token}`}
                        phone={tenant.phone}
                        message={`Hi ${first}, here is your invoice ${i.number} (${i.description}) for ${kes.format(i.amount)}:`}
                      />
                      {isManager && <VoidInvoiceButton invoiceId={i.id} number={i.number} />}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
