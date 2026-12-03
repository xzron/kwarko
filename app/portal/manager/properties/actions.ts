"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isUnitType } from "@/lib/units";
import { normalizeKenyanPhone } from "@/lib/phone";

export type ActionState =
  | {
      error?: string;
      ok?: string;
      /** Set when someone was invited (no account yet), so the UI can offer a signup link to share. */
      invitedEmail?: string;
      /** Set when a payment was confirmed, so the UI can link to and share the receipt. */
      receiptToken?: string;
    }
  | undefined;

const UNIT_STATUSES = ["vacant", "occupied", "maintenance"] as const;
const MAX_BULK_UNITS = 200;

function str(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

/** "" → null; otherwise a non-negative number, or NaN when invalid. */
function optionalAmount(value: string) {
  if (!value) return null;
  const n = Number(value.replace(/[,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

/**
 * Expands a unit label into one or more labels:
 *   "A4" → ["A4"]     "A1-A12" / "A1 - 12" → ["A1" … "A12"]     "1-20" → ["1" … "20"]
 * Zero-padding is kept ("01-10" → "01" … "10").
 */
function expandUnitLabels(input: string): string[] | { error: string } {
  const range = input.match(/^(.*?)(\d+)\s*[-–]\s*(?:\1)?(\d+)$/);
  if (!range) return [input];

  const [, prefix, fromRaw, toRaw] = range;
  const from = Number(fromRaw);
  const to = Number(toRaw);
  if (to < from) return { error: "In a range, the second number must be bigger (e.g. A1-A12)." };
  if (to - from + 1 > MAX_BULK_UNITS) return { error: `You can add up to ${MAX_BULK_UNITS} units at once.` };

  const pad = fromRaw.startsWith("0") ? fromRaw.length : 0;
  return Array.from({ length: to - from + 1 }, (_, i) => `${prefix}${String(from + i).padStart(pad, "0")}`);
}

function friendly(error: { code?: string; message: string }) {
  if (error.code === "23505") return "A unit with that label already exists in this property.";
  if (error.code === "23503") return "This unit has leases on record, so it can't be deleted.";
  if (error.code === "42501") return "You don't have permission to change this property.";
  return error.message;
}

// Property data shows up in several portals (manager, caretaker, landlord, tenant): refresh them all.
function revalidatePortal() {
  revalidatePath("/portal", "layout");
}

export async function updateProperty(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = str(formData, "property_id");
  const name = str(formData, "name");
  const account_code = str(formData, "account_code").toUpperCase() || null;
  if (!name) return { error: "Property name is required." };
  if (account_code && !/^[A-Z0-9]{1,6}$/.test(account_code))
    return { error: "The account prefix can only be letters and numbers, up to 6 (like SUN)." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("properties")
    .update({ name, city: str(formData, "city") || null, address: str(formData, "address") || null, account_code })
    .eq("id", id)
    .select("id");
  if (error) return { error: friendly(error) };
  if (!data?.length) return { error: "You don't have permission to change this property." };

  revalidatePortal();
  return { ok: "Property details saved." };
}

export async function createUnits(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const property_id = str(formData, "property_id");
  const labelInput = str(formData, "label");
  const unit_type = str(formData, "unit_type");
  const monthly_rent = optionalAmount(str(formData, "monthly_rent"));

  if (!labelInput) return { error: "Give the unit a label, like A4 — or a range like A1-A12." };
  if (!isUnitType(unit_type)) return { error: "Pick a unit type." };
  if (Number.isNaN(monthly_rent)) return { error: "Rent must be a number, like 15000." };

  const labels = expandUnitLabels(labelInput);
  if (!Array.isArray(labels)) return labels;

  const supabase = await createClient();
  // RLS only allows this for admins/managers of the property.
  const { error } = await supabase
    .from("units")
    .insert(labels.map((label) => ({ property_id, label, unit_type, monthly_rent })));
  if (error) return { error: friendly(error) };

  revalidatePortal();
  return { ok: labels.length === 1 ? `Unit ${labels[0]} added.` : `${labels.length} units added (${labels[0]}–${labels.at(-1)}).` };
}

export async function updateUnit(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = str(formData, "unit_id");
  const label = str(formData, "label");
  const status = str(formData, "status") as (typeof UNIT_STATUSES)[number];
  const unit_type = str(formData, "unit_type");
  const monthly_rent = optionalAmount(str(formData, "monthly_rent"));

  if (!label) return { error: "Label is required." };
  if (!UNIT_STATUSES.includes(status)) return { error: "Pick a valid status." };
  if (!isUnitType(unit_type)) return { error: "Pick a unit type." };
  if (Number.isNaN(monthly_rent)) return { error: "Rent must be a number." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("units")
    .update({ label, status, unit_type, monthly_rent })
    .eq("id", id)
    .select("id");
  if (error) return { error: friendly(error) };
  if (!data?.length) return { error: "You don't have permission to change this unit." };

  revalidatePortal();
  return { ok: "Saved." };
}

export async function deleteUnit(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = str(formData, "unit_id");

  const supabase = await createClient();
  const { data, error } = await supabase.from("units").delete().eq("id", id).select("id");
  if (error) return { error: friendly(error) };
  if (!data?.length) return { error: "You don't have permission to delete this unit." };

  revalidatePortal();
  return { ok: "Unit deleted." };
}

/* ---------------------------------------------------------------- people & tenants */

const INVITE_ROLES = ["landlord", "caretaker", "manager"] as const;

function todayInNairobi() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
}

export async function inviteMember(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const property_id = str(formData, "property_id");
  const email = str(formData, "email").toLowerCase();
  const full_name = str(formData, "full_name") || null;
  const role = str(formData, "role") as (typeof INVITE_ROLES)[number];

  if (!email) return { error: "Enter their email address." };
  if (!INVITE_ROLES.includes(role)) return { error: "Pick a role." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("invite_member", {
    _property: property_id,
    _email: email,
    _role: role,
    _full_name: full_name,
  });
  if (error) return { error: friendly(error) };

  revalidatePortal();
  return data === "added"
    ? { ok: `${email} already has an account and now has access.` }
    : { ok: `Invite saved for ${email}.`, invitedEmail: email };
}

export async function addTenant(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const unit_id = str(formData, "unit_id");
  const full_name = str(formData, "full_name");
  const phoneInput = str(formData, "phone");
  const email = str(formData, "email").toLowerCase() || null;
  const id_number = str(formData, "id_number") || null;
  const monthly_rent = optionalAmount(str(formData, "monthly_rent"));
  const deposit = optionalAmount(str(formData, "deposit")) ?? 0;
  const rent_due_day = Number(str(formData, "rent_due_day") || "1");
  const start_date = str(formData, "start_date") || todayInNairobi();
  const portal = formData.get("portal") === "on";

  if (!full_name) return { error: "Enter the tenant's name." };
  const phone = normalizeKenyanPhone(phoneInput);
  if (!phone) return { error: "Enter a valid Kenyan phone number, like 0712 345 678." };
  if (monthly_rent == null || Number.isNaN(monthly_rent)) return { error: "Enter the monthly rent, like 15000." };
  if (Number.isNaN(deposit)) return { error: "Deposit must be a number." };
  if (!Number.isInteger(rent_due_day) || rent_due_day < 1 || rent_due_day > 28)
    return { error: "Rent due day must be between 1 and 28." };
  if (portal && !email) return { error: "Add their email to give them portal access." };

  const supabase = await createClient();
  const { data: tenantId, error } = await supabase.rpc("add_tenant", {
    _unit: unit_id,
    _full_name: full_name,
    _phone: phone,
    _monthly_rent: monthly_rent,
    _start_date: start_date,
    _deposit: deposit,
    _rent_due_day: rent_due_day,
    _email: email,
    _id_number: id_number,
  });
  if (error) return { error: friendly(error) };
  revalidatePortal();

  if (!portal || !email) return { ok: `${full_name} moved in.` };

  const invite = await supabase.rpc("invite_tenant_portal", { _tenant: tenantId, _email: email });
  if (invite.error) return { ok: `${full_name} moved in, but the portal invite failed: ${friendly(invite.error)}` };
  return invite.data === "added"
    ? { ok: `${full_name} moved in and can see their lease in the tenant portal.` }
    : { ok: `${full_name} moved in. Share the signup link so they can use the tenant portal.`, invitedEmail: email };
}

export async function inviteTenantToPortal(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const tenant_id = str(formData, "tenant_id");
  const email = str(formData, "email").toLowerCase();
  if (!email) return { error: "Enter their email address." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("invite_tenant_portal", { _tenant: tenant_id, _email: email });
  if (error) return { error: friendly(error) };

  revalidatePortal();
  return data === "added"
    ? { ok: "They already had an account: portal access is on." }
    : { ok: "Invite saved. Share the signup link with them.", invitedEmail: email };
}

export async function endLease(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const lease_id = str(formData, "lease_id");
  const start_date = str(formData, "start_date");
  const today = todayInNairobi();
  // A lease that hasn't started yet ends on its start date (end_date can't be before start_date).
  const end_date = start_date && start_date > today ? start_date : today;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leases")
    .update({ status: "ended", end_date })
    .eq("id", lease_id)
    .select("id");
  if (error) return { error: friendly(error) };
  if (!data?.length) return { error: "You don't have permission to move this tenant out." };

  revalidatePortal();
  return { ok: "Moved out. The unit is vacant again." };
}

export async function cancelInvitation(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const invitation_id = str(formData, "invitation_id");

  const supabase = await createClient();
  const { data, error } = await supabase.from("invitations").delete().eq("id", invitation_id).select("id");
  if (error) return { error: friendly(error) };
  if (!data?.length) return { error: "That invite was already accepted or cancelled." };

  revalidatePortal();
  return { ok: "Invite cancelled." };
}

export async function removeMember(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const membership_id = str(formData, "membership_id");

  const supabase = await createClient();
  const { data, error } = await supabase.from("memberships").delete().eq("id", membership_id).select("id");
  if (error) return { error: friendly(error) };
  if (!data?.length) return { error: "You don't have permission to remove this person." };

  revalidatePortal();
  return { ok: "Removed." };
}
