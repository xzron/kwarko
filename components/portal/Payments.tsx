"use client";

import { useActionState, useState } from "react";
import { LuBan, LuCheck, LuCopy, LuExternalLink, LuLandmark, LuPlus, LuPrinter, LuReceipt, LuTrash2, LuWallet, LuX } from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import {
  addCharge,
  addPaymentOption,
  deletePaymentOption,
  recordPayment,
  reviewPayment,
  voidInvoice,
} from "@/app/portal/payments/actions";
import type { ActionState } from "@/app/portal/manager/properties/actions";
import {
  optionKindLabel,
  PAYMENT_METHODS,
  PAYMENT_OPTION_KINDS,
  todayInNairobi,
  type PaymentMethod,
  type PaymentOption,
  type PaymentOptionKind,
} from "@/lib/billing";
import { formatKenyanPhone } from "@/lib/phone";
import { buttonClass, cx, Field, inputClass } from "./ui";
import { SubmitButton } from "./SubmitButton";

const small = inputClass.replace("px-4 py-2.5", "px-3 py-2");

function Message({ state }: { state: ActionState }) {
  if (state?.error) return <p className="rounded-2xl bg-clay-50 px-4 py-2 text-sm text-clay-700">{state.error}</p>;
  if (state?.ok) return <p className="rounded-2xl bg-leaf-50 px-4 py-2 text-sm text-leaf-600">{state.ok}</p>;
  return null;
}

/* ------------------------------------------------------------------ sharing */

/** Open / Copy link / WhatsApp for a shareable invoice or receipt. */
export function ShareDoc({ path, message, phone, compact }: {
  /** e.g. /receipt/abc… */
  path: string;
  /** WhatsApp text; the link is appended. */
  message: string;
  /** Tenant's phone (+2547…) to open WhatsApp straight to their chat. */
  phone?: string | null;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}${path}`;
  const chip = cx(buttonClass.ghost, "bg-white px-3 py-1.5 text-xs", !compact && "border border-sand-200");

  async function copy() {
    await navigator.clipboard.writeText(url());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <a href={path} target="_blank" rel="noopener" className={chip}>
        <LuExternalLink size={14} /> View
      </a>
      <button type="button" onClick={copy} className={chip}>
        {copied ? <LuCheck size={14} /> : <LuCopy size={14} />}
        {copied ? "Copied" : "Copy link"}
      </button>
      <button
        type="button"
        onClick={() => {
          const to = phone ? phone.replace(/^\+/, "") : "";
          window.open(`https://wa.me/${to}?text=${encodeURIComponent(`${message} ${url()}`)}`, "_blank", "noopener");
        }}
        className={cx(chip, "text-leaf-600")}
      >
        <FaWhatsapp size={14} /> WhatsApp
      </button>
    </div>
  );
}

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={cx(buttonClass.ghost, "bg-white print:hidden")}>
      <LuPrinter size={16} /> Print / save PDF
    </button>
  );
}

/* ------------------------------------------------------------------ record a payment */

const REFERENCE_LABEL: Record<PaymentMethod, string> = {
  mpesa: "M-Pesa code",
  bank: "Bank reference (optional)",
  cash: "Reference (optional)",
  other: "Reference (optional)",
};

export function RecordPaymentForm({ leaseId, tenantName, tenantPhone, suggestedAmount, onClose, needsApproval }: {
  leaseId: string;
  tenantName: string;
  tenantPhone?: string | null;
  suggestedAmount?: number;
  onClose?: () => void;
  /** Caretakers: payments wait for a manager to confirm. */
  needsApproval?: boolean;
}) {
  const [state, action] = useActionState(recordPayment, undefined);
  const [method, setMethod] = useState<PaymentMethod>("mpesa");

  if (state?.ok) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl bg-leaf-50/60 p-3">
        <Message state={state} />
        {state.receiptToken && (
          <ShareDoc
            path={`/receipt/${state.receiptToken}`}
            phone={tenantPhone}
            message={`Hi ${tenantName.split(" ")[0]}, here is your rent receipt:`}
          />
        )}
        {onClose && (
          <button type="button" onClick={onClose} className="self-start text-xs font-semibold text-ink-soft hover:text-ink">
            Done
          </button>
        )}
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3 rounded-2xl border border-clay-100 bg-clay-50/40 p-4">
      <input type="hidden" name="lease_id" value={leaseId} />
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="How they paid">
        {PAYMENT_METHODS.map((m) => (
          <label
            key={m.value}
            className={cx(
              "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              method === m.value ? "border-clay-500 bg-clay-500 text-white" : "border-sand-200 bg-white text-ink-soft hover:border-sand-300",
            )}
          >
            <input
              type="radio"
              name="method"
              value={m.value}
              checked={method === m.value}
              onChange={() => setMethod(m.value)}
              className="sr-only"
            />
            {m.label}
          </label>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Amount (KES)" htmlFor={`pa-${leaseId}`}>
          <input
            id={`pa-${leaseId}`}
            name="amount"
            inputMode="decimal"
            required
            defaultValue={suggestedAmount && suggestedAmount > 0 ? suggestedAmount : ""}
            className={small}
          />
        </Field>
        <Field label="Date paid" htmlFor={`pd-${leaseId}`}>
          <input
            id={`pd-${leaseId}`}
            name="paid_on"
            type="date"
            max={todayInNairobi()}
            defaultValue={todayInNairobi()}
            className={small}
          />
        </Field>
        <Field label={REFERENCE_LABEL[method]} htmlFor={`pr-${leaseId}`}>
          <input
            id={`pr-${leaseId}`}
            name="reference"
            required={method === "mpesa"}
            placeholder={method === "mpesa" ? "SLK4H7XY2Q" : ""}
            className={cx(small, method === "mpesa" && "uppercase")}
            autoCapitalize="characters"
          />
        </Field>
      </div>
      <Field label="Note (optional)" htmlFor={`pn-${leaseId}`}>
        <input id={`pn-${leaseId}`} name="note" placeholder="e.g. paid by her brother" className={small} />
      </Field>
      {needsApproval && (
        <p className="text-xs text-ink-faint">A manager will confirm this payment before the receipt is issued.</p>
      )}
      <Message state={state} />
      <div className="flex gap-2">
        <SubmitButton className={buttonClass.primary} icon={<LuReceipt size={16} />} pendingLabel="Saving…">
          Record payment
        </SubmitButton>
        {onClose && (
          <button type="button" onClick={onClose} className={buttonClass.ghost}>
            <LuX size={16} /> Cancel
          </button>
        )}
      </div>
    </form>
  );
}

/** A "Record payment" button that opens the form inline. */
export function RecordPaymentToggle(props: Omit<React.ComponentProps<typeof RecordPaymentForm>, "onClose"> & {
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  if (open) return <RecordPaymentForm {...props} onClose={() => setOpen(false)} />;
  return (
    <button
      onClick={() => setOpen(true)}
      className="inline-flex items-center gap-1.5 self-start rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-clay-600 ring-1 ring-clay-100 hover:bg-clay-50"
    >
      <LuReceipt size={14} /> {props.label ?? "Record payment"}
    </button>
  );
}

/* ------------------------------------------------------------------ manager actions */

export function ReviewPaymentButtons({ paymentId }: { paymentId: string }) {
  const [state, action] = useActionState(reviewPayment, undefined);
  if (state?.ok) return <span className="text-xs font-semibold text-leaf-600">{state.ok}</span>;
  return (
    <div className="flex flex-col items-end gap-1">
      <form action={action} className="flex gap-1.5">
        <input type="hidden" name="payment_id" value={paymentId} />
        <SubmitButton
          name="decision"
          value="confirm"
          icon={<LuCheck size={14} />}
          spinnerSize={14}
          className={cx(buttonClass.primary, "bg-leaf-600 px-3 py-1.5 text-xs hover:bg-leaf-600/90")}
        >
          Confirm
        </SubmitButton>
        <SubmitButton
          name="decision"
          value="reject"
          spinnerSize={14}
          onClick={(e) => {
            if (!confirm("Reject this payment? It won't count towards the tenant's balance.")) e.preventDefault();
          }}
          className={cx(buttonClass.ghost, "px-3 py-1.5 text-xs")}
        >
          Reject
        </SubmitButton>
      </form>
      {state?.error && <Message state={state} />}
    </div>
  );
}

export function VoidInvoiceButton({ invoiceId, number }: { invoiceId: string; number: string }) {
  const [state, action] = useActionState(voidInvoice, undefined);
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Cancel invoice ${number}? It will no longer count towards the balance.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="invoice_id" value={invoiceId} />
      <SubmitButton
        title="Cancel invoice"
        aria-label={`Cancel invoice ${number}`}
        icon={<LuBan size={15} />}
        spinnerSize={15}
        className="grid size-8 place-items-center rounded-xl text-ink-faint hover:bg-clay-50 hover:text-clay-600 disabled:opacity-50"
      />
      {state?.error && <span className="text-xs text-clay-700">{state.error}</span>}
    </form>
  );
}

export function AddChargeForm({ leaseId }: { leaseId: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await addCharge(prev, fd);
    if (result?.ok) setOpen(false);
    return result;
  }, undefined);

  if (!open) {
    return (
      <div className="flex flex-col gap-2">
        {state?.ok && <Message state={state} />}
        <button onClick={() => setOpen(true)} className={cx(buttonClass.ghost, "self-start bg-white ring-1 ring-sand-200")}>
          <LuPlus size={16} /> Add a charge
        </button>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3 rounded-2xl border border-sand-200 bg-sand-50 p-4">
      <input type="hidden" name="lease_id" value={leaseId} />
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <Field label="What for" htmlFor={`cd-${leaseId}`}>
          <input
            id={`cd-${leaseId}`}
            name="description"
            required
            placeholder="Arrears before Dec 2026, water, repairs…"
            className={small}
          />
        </Field>
        <Field label="Amount (KES)" htmlFor={`ca-${leaseId}`}>
          <input id={`ca-${leaseId}`} name="amount" inputMode="decimal" required className={small} />
        </Field>
        <Field label="Due" htmlFor={`cdd-${leaseId}`}>
          <input id={`cdd-${leaseId}`} name="due_date" type="date" defaultValue={todayInNairobi()} className={small} />
        </Field>
      </div>
      <Message state={state} />
      <div className="flex gap-2">
        <SubmitButton className={buttonClass.primary} pendingLabel="Adding…">
          Add charge
        </SubmitButton>
        <button type="button" onClick={() => setOpen(false)} className={buttonClass.ghost}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ how tenants pay */

/** Icon button that copies a value (e.g. a till number) to the clipboard. */
export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={copied ? "Copied" : label}
      title={copied ? "Copied" : label}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="grid size-9 flex-none place-items-center rounded-xl text-ink-soft transition hover:bg-white hover:text-clay-600"
    >
      {copied ? <LuCheck size={18} className="text-leaf-600" /> : <LuCopy size={18} />}
    </button>
  );
}

/** "Paybill 123456 · Account SUN-A12" style lines for one payment option. */
export function PaymentOptionLines({ option, accountNumber }: { option: PaymentOption; accountNumber?: string }) {
  const rows: [string, string][] = [];
  switch (option.kind) {
    case "mpesa_paybill":
      rows.push(["Paybill", option.number], ["Account", option.account || accountNumber || "Your unit number"]);
      break;
    case "mpesa_till":
      rows.push(["Till number", option.number]);
      break;
    case "mpesa_phone":
      rows.push(["Send money to", formatKenyanPhone(option.number)]);
      break;
    case "bank":
      rows.push(["Account number", option.number]);
      if (option.account) rows.push(["Reference", option.account]);
      else if (accountNumber) rows.push(["Reference", accountNumber]);
      break;
  }
  return (
    <div>
      <div className="text-sm font-semibold">
        {optionKindLabel(option.kind)}
        {option.name && <span className="font-normal text-ink-faint"> · {option.name}</span>}
      </div>
      <dl className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-1.5">
            <dt className="text-ink-faint">{k}</dt>
            <dd className="font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function DeleteOption({ id }: { id: string }) {
  const [, action] = useActionState(deletePaymentOption, undefined);
  return (
    <form action={action}>
      <input type="hidden" name="option_id" value={id} />
      <SubmitButton
        aria-label="Remove"
        title="Remove"
        icon={<LuTrash2 size={16} />}
        className="grid size-9 place-items-center rounded-xl text-ink-soft hover:bg-clay-50 hover:text-clay-600 disabled:opacity-50"
      />
    </form>
  );
}

const OPTION_HELP: Record<PaymentOptionKind, { name: string; account?: string }> = {
  mpesa_paybill: {
    name: "Business name (optional)",
    account: "Fixed account (optional)",
  },
  mpesa_till: { name: "Business name (optional)" },
  mpesa_phone: { name: "Registered name (optional)" },
  bank: { name: "Bank & branch", account: "Fixed reference (optional)" },
};

export function PaymentOptionsPanel({ propertyId, options, exampleAccount }: {
  propertyId: string;
  options: (PaymentOption & { id: string })[];
  /** Account number of the first unit, to explain unit account numbers. */
  exampleAccount: string | null;
}) {
  const [kind, setKind] = useState<PaymentOptionKind>("mpesa_paybill");
  const [state, action] = useActionState(addPaymentOption, undefined);
  const help = OPTION_HELP[kind];
  const kindInfo = PAYMENT_OPTION_KINDS.find((k) => k.value === kind)!;

  return (
    <div className="flex flex-col gap-5">
      {options.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {options.map((o) => (
            <li key={o.id} className="flex items-center gap-4 rounded-2xl border border-sand-200/70 bg-sand-100/70 px-4 py-3">
              <span className="grid size-11 flex-none place-items-center rounded-xl bg-clay-500 text-white shadow-sm">
                {o.kind === "bank" ? <LuLandmark size={20} /> : <LuWallet size={20} />}
              </span>
              <div className="min-w-0 flex-1">
                <PaymentOptionLines option={o} accountNumber={exampleAccount ?? undefined} />
              </div>
              <DeleteOption id={o.id} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-faint">
          No payment details yet. Add the paybill, till or account tenants pay to; it will be printed on every invoice.
        </p>
      )}

      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="property_id" value={propertyId} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Type" htmlFor="po-kind">
            <select
              id="po-kind"
              name="kind"
              value={kind}
              onChange={(e) => setKind(e.target.value as PaymentOptionKind)}
              className={inputClass}
            >
              {PAYMENT_OPTION_KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label={kindInfo.numberLabel} htmlFor="po-number">
            <input
              id="po-number"
              name="number"
              required
              inputMode={kind === "bank" ? "text" : "numeric"}
              className={inputClass}
            />
          </Field>
          <Field label={help.name} htmlFor="po-name">
            <input id="po-name" name="name" required={kind === "bank"} className={inputClass} />
          </Field>
          {help.account && (
            <Field label={help.account} htmlFor="po-account">
              <input id="po-account" name="account" className={inputClass} />
            </Field>
          )}
        </div>
        {kind === "mpesa_paybill" && (
          <p className="text-xs text-ink-faint">
            Leave the account empty and each tenant uses their unit&apos;s account number
            {exampleAccount ? (
              <>
                {" "}
                (e.g. <span className="font-semibold text-ink-soft">{exampleAccount}</span>)
              </>
            ) : null}
            , so you can tell who paid. Use a fixed account for bank paybills like Equity 247247.
          </p>
        )}
        <Message state={state} />
        <SubmitButton className={cx(buttonClass.primary, "self-start")} icon={<LuPlus size={16} />} pendingLabel="Saving…">
          Add payment option
        </SubmitButton>
      </form>
    </div>
  );
}
