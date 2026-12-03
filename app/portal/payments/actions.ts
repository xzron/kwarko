"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { PAYMENT_METHODS, PAYMENT_OPTION_KINDS, todayInNairobi, type PaymentMethod } from "@/lib/billing";
import { normalizeKenyanPhone } from "@/lib/phone";
import type { ActionState } from "@/app/portal/manager/properties/actions";

function str(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

/** A positive amount, or NaN. */
function amount(value: string) {
  const n = Number(value.replace(/[,\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : NaN;
}

function friendly(error: { code?: string; message: string }) {
  if (error.code === "42501") return "You don't have permission to do that.";
  if (error.code === "23505") return "That was already recorded.";
  return error.message;
}

function revalidatePortal() {
  revalidatePath("/portal", "layout");
}

export async function recordPayment(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const lease_id = str(formData, "lease_id");
  const value = amount(str(formData, "amount"));
  const method = str(formData, "method") as PaymentMethod;
  const paid_on = str(formData, "paid_on") || todayInNairobi();
  const reference = str(formData, "reference") || null;
  const note = str(formData, "note") || null;

  if (Number.isNaN(value)) return { error: "Enter the amount paid, like 15000." };
  if (!PAYMENT_METHODS.some((m) => m.value === method)) return { error: "Choose how they paid." };

  const supabase = await createClient();
  const { data: id, error } = await supabase.rpc("record_payment", {
    _lease: lease_id,
    _amount: value,
    _method: method,
    _paid_on: paid_on,
    _reference: reference,
    _note: note,
  });
  if (error) return { error: friendly(error) };

  const { data: payment } = await supabase
    .from("payments")
    .select("status, receipt_number, share_token")
    .eq("id", id)
    .single();
  revalidatePortal();

  if (payment?.status === "pending") {
    return { ok: "Payment recorded. It will show on the tenant's balance once a manager confirms it." };
  }
  return {
    ok: `Payment recorded. Receipt ${payment?.receipt_number ?? ""} is ready.`,
    receiptToken: payment?.share_token ?? undefined,
  };
}

export async function reviewPayment(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const payment_id = str(formData, "payment_id");
  const approve = str(formData, "decision") === "confirm";
  const reason = str(formData, "reason") || null;

  const supabase = await createClient();
  const { error } = await supabase.rpc("review_payment", { _payment: payment_id, _approve: approve, _reason: reason });
  if (error) return { error: friendly(error) };

  revalidatePortal();
  return { ok: approve ? "Confirmed. A receipt has been issued." : "Payment rejected." };
}

export async function addCharge(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const lease_id = str(formData, "lease_id");
  const description = str(formData, "description");
  const value = amount(str(formData, "amount"));
  const due_date = str(formData, "due_date") || todayInNairobi();

  if (!description) return { error: "Describe the charge, like “Water for November”." };
  if (Number.isNaN(value)) return { error: "Enter an amount above zero." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("add_charge", {
    _lease: lease_id,
    _description: description,
    _amount: value,
    _due_date: due_date,
  });
  if (error) return { error: friendly(error) };

  revalidatePortal();
  return { ok: "Charge added." };
}

export async function voidInvoice(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("void_invoice", { _invoice: str(formData, "invoice_id") });
  if (error) return { error: friendly(error) };

  revalidatePortal();
  return { ok: "Invoice cancelled." };
}

/* ---------------------------------------------------------------- how tenants pay */

export async function addPaymentOption(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const property_id = str(formData, "property_id");
  const kind = str(formData, "kind");
  let number = str(formData, "number").replace(/\s+/g, " ");
  const name = str(formData, "name") || null;
  const account = str(formData, "account") || null;

  if (!PAYMENT_OPTION_KINDS.some((k) => k.value === kind)) return { error: "Choose how tenants pay." };
  if (!number) return { error: "Enter the number tenants pay to." };
  if (kind === "mpesa_paybill" || kind === "mpesa_till") {
    number = number.replace(/\s/g, "");
    if (!/^\d{5,7}$/.test(number)) return { error: "Paybill and till numbers are 5–7 digits." };
  }
  if (kind === "mpesa_phone") {
    const phone = normalizeKenyanPhone(number);
    if (!phone) return { error: "Enter a valid Kenyan phone number, like 0712 345 678." };
    number = phone;
  }
  if (kind === "bank" && !name) return { error: "Add the bank name, like “Equity Bank, Kenyatta Ave”." };

  const supabase = await createClient();
  const { error } = await supabase.from("payment_options").insert({ property_id, kind, number, name, account });
  if (error) return { error: friendly(error) };

  revalidatePortal();
  return { ok: "Saved. It will show on invoices." };
}

export async function deletePaymentOption(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payment_options")
    .delete()
    .eq("id", str(formData, "option_id"))
    .select("id");
  if (error) return { error: friendly(error) };
  if (!data?.length) return { error: "You don't have permission to change this." };

  revalidatePortal();
  return { ok: "Removed." };
}
