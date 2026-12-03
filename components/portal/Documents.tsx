import { LuCircleCheck } from "react-icons/lu";
import {
  balanceText,
  formatDate,
  kes,
  methodLabel,
  unitAccountNumber,
  type PaymentMethod,
  type PaymentOption,
} from "@/lib/billing";
import { PaymentOptionLines, PrintButton } from "./Payments";
import { cx } from "./ui";

/** Shared fields of a public invoice / receipt (see get_invoice_document / get_receipt_document). */
type DocContext = {
  organization: string;
  property: string;
  property_location: string | null;
  account_code: string | null;
  unit: string;
  tenant: string;
  tenant_phone: string | null;
  balance: number;
  payment_options: PaymentOption[];
};
export type InvoiceDoc = DocContext & {
  number: string;
  description: string;
  amount: number;
  amount_paid: number;
  issued_on: string;
  due_date: string;
  voided: boolean;
};
export type ReceiptDoc = DocContext & {
  number: string;
  amount: number;
  method: PaymentMethod;
  reference: string | null;
  paid_on: string;
};

/** Page frame for documents opened from a shared link (no portal chrome). */
export function DocShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-sand-50 px-4 py-8 font-sans text-ink sm:py-14 print:bg-white print:p-0">
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <div className="flex justify-end print:hidden">
          <PrintButton />
        </div>
        {children}
        <p className="text-center text-xs text-ink-faint print:hidden">Issued with Kwarko</p>
      </div>
    </div>
  );
}

export function DocNotFound({ kind }: { kind: "invoice" | "receipt" }) {
  return (
    <div className="rounded-3xl border border-sand-200 bg-white p-10 text-center">
      <p className="text-lg font-semibold">This {kind} link isn&apos;t valid</p>
      <p className="mt-1 text-sm text-ink-soft">Ask your property manager to send it again.</p>
    </div>
  );
}

function Paper({ children }: { children: React.ReactNode }) {
  return (
    <article className="relative overflow-hidden rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-10 print:rounded-none print:border-0 print:shadow-none">
      {children}
    </article>
  );
}

function Header({ title, number, doc }: { title: string; number: string; doc: DocContext }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4 border-b border-sand-200 pb-6">
      <div>
        <div className="text-xl font-semibold">{doc.organization}</div>
        <div className="text-sm text-ink-soft">{doc.property}</div>
        {doc.property_location && <div className="text-sm text-ink-faint">{doc.property_location}</div>}
      </div>
      <div className="text-right">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-clay-600">{title}</div>
        <div className="mt-1 font-mono text-lg font-semibold">{number}</div>
      </div>
    </header>
  );
}

function Detail({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-xs font-medium uppercase tracking-wide text-ink-faint">{label}</dt>
      <dd className="mt-0.5 font-semibold">{children}</dd>
    </div>
  );
}

export function InvoiceDocument({ doc }: { doc: InvoiceDoc }) {
  const due = Math.max(0, doc.amount - doc.amount_paid);
  const paid = !doc.voided && due === 0;
  const account = unitAccountNumber(doc.account_code, doc.unit);

  return (
    <Paper>
      {(paid || doc.voided) && (
        <div
          className={cx(
            "absolute right-6 top-28 -rotate-12 rounded-xl border-4 px-4 py-1 text-2xl font-black uppercase tracking-widest opacity-80 sm:right-10",
            paid ? "border-leaf-600 text-leaf-600" : "border-ink-faint text-ink-faint",
          )}
        >
          {paid ? "Paid" : "Cancelled"}
        </div>
      )}
      <Header title="Invoice" number={doc.number} doc={doc} />

      <dl className="grid grid-cols-2 gap-5 py-6 sm:grid-cols-3">
        <Detail label="Billed to">{doc.tenant}</Detail>
        <Detail label="Unit">{doc.unit}</Detail>
        <Detail label="Issued">{formatDate(doc.issued_on)}</Detail>
        <Detail label="Due date">{formatDate(doc.due_date)}</Detail>
      </dl>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-y border-sand-200 text-left text-xs uppercase tracking-wide text-ink-faint">
            <th className="py-2 font-medium">Description</th>
            <th className="py-2 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-sand-100">
            <td className="py-3">{doc.description}</td>
            <td className="py-3 text-right tabular-nums">{kes.format(doc.amount)}</td>
          </tr>
          {doc.amount_paid > 0 && (
            <tr>
              <td className="pt-3 text-ink-soft">Paid</td>
              <td className="pt-3 text-right tabular-nums text-ink-soft">− {kes.format(doc.amount_paid)}</td>
            </tr>
          )}
          <tr>
            <td className="pt-3 text-base font-semibold">Amount due</td>
            <td className="pt-3 text-right text-xl font-semibold tabular-nums">
              {kes.format(doc.voided ? 0 : due)}
            </td>
          </tr>
        </tbody>
      </table>

      {!doc.voided && (
        <p className="mt-4 rounded-2xl bg-sand-100 px-4 py-2 text-sm text-ink-soft">
          Your account balance today: <span className="font-semibold text-ink">{balanceText(doc.balance)}</span>
        </p>
      )}

      {!paid && !doc.voided && (
        <section className="mt-8 border-t border-sand-200 pt-6">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-faint">How to pay</h2>
          {doc.payment_options.length > 0 ? (
            <div className="flex flex-col gap-4">
              {doc.payment_options.map((o, i) => (
                <PaymentOptionLines key={i} option={o} accountNumber={account} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-soft">Contact your property manager or caretaker for payment details.</p>
          )}
          <p className="mt-4 text-xs text-ink-faint">
            Paying cash? Always ask for a receipt. Keep your M-Pesa confirmation SMS until you get one.
          </p>
        </section>
      )}
    </Paper>
  );
}

export function ReceiptDocument({ doc }: { doc: ReceiptDoc }) {
  return (
    <Paper>
      <Header title="Receipt" number={doc.number} doc={doc} />

      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <LuCircleCheck size={36} className="text-leaf-600" />
        <div className="text-sm text-ink-soft">Payment received</div>
        <div className="text-4xl font-semibold tracking-tight tabular-nums">{kes.format(doc.amount)}</div>
      </div>

      <dl className="grid grid-cols-2 gap-5 border-t border-sand-200 pt-6 sm:grid-cols-3">
        <Detail label="Received from">{doc.tenant}</Detail>
        <Detail label="Unit">{doc.unit}</Detail>
        <Detail label="Date paid">{formatDate(doc.paid_on)}</Detail>
        <Detail label="Paid by">{methodLabel(doc.method)}</Detail>
        {doc.reference && (
          <Detail label={doc.method === "mpesa" ? "M-Pesa code" : "Reference"}>
            <span className="font-mono">{doc.reference}</span>
          </Detail>
        )}
        <Detail label="Balance today">{balanceText(doc.balance)}</Detail>
      </dl>

      <p className="mt-8 text-center text-sm text-ink-soft">Asante! Thank you for your payment.</p>
    </Paper>
  );
}
