"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isUnitType } from "@/lib/units";

export type ActionState = { error?: string; ok?: string } | undefined;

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

function revalidateProperty(propertyId: string) {
  revalidatePath(`/portal/manager/properties/${propertyId}`);
  revalidatePath("/portal/manager", "layout");
}

export async function updateProperty(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = str(formData, "property_id");
  const name = str(formData, "name");
  if (!name) return { error: "Property name is required." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("properties")
    .update({ name, city: str(formData, "city") || null, address: str(formData, "address") || null })
    .eq("id", id)
    .select("id");
  if (error) return { error: friendly(error) };
  if (!data?.length) return { error: "You don't have permission to change this property." };

  revalidateProperty(id);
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

  revalidateProperty(property_id);
  return { ok: labels.length === 1 ? `Unit ${labels[0]} added.` : `${labels.length} units added (${labels[0]}–${labels.at(-1)}).` };
}

export async function updateUnit(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = str(formData, "unit_id");
  const property_id = str(formData, "property_id");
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

  revalidateProperty(property_id);
  return { ok: "Saved." };
}

export async function deleteUnit(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = str(formData, "unit_id");
  const property_id = str(formData, "property_id");

  const supabase = await createClient();
  const { data, error } = await supabase.from("units").delete().eq("id", id).select("id");
  if (error) return { error: friendly(error) };
  if (!data?.length) return { error: "You don't have permission to delete this unit." };

  revalidateProperty(property_id);
  return { ok: "Unit deleted." };
}
