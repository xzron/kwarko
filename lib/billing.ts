/** Shared rent & payment helpers (server and client). */

export type PaymentMethod = "cash" | "mpesa" | "bank" | "other";
export type PaymentStatus = "pending" | "confirmed" | "rejected";
export type PaymentOptionKind = "mpesa_paybill" | "mpesa_till" | "mpesa_phone" | "bank";

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "mpesa", label: "M-Pesa" },
  { value: "cash", label: "Cash" },
  { value: "bank", label: "Bank" },
  { value: "other", label: "Other" },
];

export function methodLabel(method: PaymentMethod) {
  return PAYMENT_METHODS.find((m) => m.value === method)?.label ?? method;
}

export const PAYMENT_OPTION_KINDS: { value: PaymentOptionKind; label: string; numberLabel: string }[] = [
  { value: "mpesa_paybill", label: "M-Pesa Paybill", numberLabel: "Business number" },
  { value: "mpesa_till", label: "M-Pesa Till (Buy Goods)", numberLabel: "Till number" },
  { value: "mpesa_phone", label: "M-Pesa to a phone (Send Money)", numberLabel: "Phone number" },
  { value: "bank", label: "Bank deposit / transfer", numberLabel: "Account number" },
];

export function optionKindLabel(kind: PaymentOptionKind) {
  return PAYMENT_OPTION_KINDS.find((k) => k.value === kind)?.label ?? kind;
}

export type PaymentOption = {
  id?: string;
  kind: PaymentOptionKind;
  number: string;
  name: string | null;
  account: string | null;
};

/** The account number a tenant types at a paybill: "SUN-A12", or just "A12" without a property code. */
export function unitAccountNumber(accountCode: string | null | undefined, unitLabel: string) {
  const label = unitLabel.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return accountCode ? `${accountCode}-${label}` : label;
}

export const kes = new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 });
export const shortDate = new Intl.DateTimeFormat("en-KE", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC", // dates from the database are plain YYYY-MM-DD
});

export function formatDate(value: string | null | undefined) {
  return value ? shortDate.format(new Date(value)) : "";
}

export function todayInNairobi() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
}

export type InvoiceState = "paid" | "partial" | "overdue" | "due" | "void";

export function invoiceState(
  inv: { amount: number; amount_paid: number; due_date: string; voided_at?: string | null; voided?: boolean },
  today = todayInNairobi(),
): InvoiceState {
  if (inv.voided_at || inv.voided) return "void";
  if (inv.amount_paid >= inv.amount) return "paid";
  if (inv.due_date < today) return "overdue";
  return inv.amount_paid > 0 ? "partial" : "due";
}

export const INVOICE_STATE: Record<InvoiceState, { label: string; tone: "leaf" | "honey" | "clay" | "sand" }> = {
  paid: { label: "Paid", tone: "leaf" },
  partial: { label: "Part paid", tone: "honey" },
  due: { label: "Due", tone: "honey" },
  overdue: { label: "Overdue", tone: "clay" },
  void: { label: "Cancelled", tone: "sand" },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: "leaf" | "honey" | "sand" }> = {
  confirmed: { label: "Confirmed", tone: "leaf" },
  pending: { label: "Awaiting confirmation", tone: "honey" },
  rejected: { label: "Rejected", tone: "sand" },
};

/** "Owes KES 5,000", "Paid up", "KES 2,000 credit". */
export function balanceText(balance: number) {
  if (balance > 0) return `Owes ${kes.format(balance)}`;
  if (balance < 0) return `${kes.format(-balance)} credit`;
  return "Paid up";
}

/**
 * Lease balances (invoiced − confirmed payments) from rows that carry a lease_id.
 * Positive = owed, negative = credit.
 */
export function leaseBalances(
  invoices: { lease_id: string; amount: number | string; voided_at: string | null }[],
  payments: { lease_id: string; amount: number | string; status: PaymentStatus }[],
) {
  const balances = new Map<string, number>();
  for (const i of invoices) {
    if (!i.voided_at) balances.set(i.lease_id, (balances.get(i.lease_id) ?? 0) + Number(i.amount));
  }
  for (const p of payments) {
    if (p.status === "confirmed") balances.set(p.lease_id, (balances.get(p.lease_id) ?? 0) - Number(p.amount));
  }
  return balances;
}
