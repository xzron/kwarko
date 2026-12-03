"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isCategory, isPriority, isStatus } from "@/lib/maintenance";
import type { ActionState } from "@/app/portal/manager/properties/actions";

function str(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function friendly(error: { code?: string; message: string }) {
  if (error.code === "42501") return "You don't have permission to do that.";
  return error.message;
}

function revalidatePortal() {
  revalidatePath("/portal", "layout");
}

/** `where` is a unit id, or "property:<id>" for a common area. */
export async function createRequest(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const where = str(formData, "where");
  const title = str(formData, "title");
  const category = str(formData, "category");
  const priority = str(formData, "priority") || "normal";

  if (!where) return { error: "Choose where the problem is." };
  if (title.length < 3) return { error: "Say briefly what needs fixing, like “Kitchen sink leaking”." };
  if (!isCategory(category)) return { error: "Choose what kind of problem it is." };
  if (!isPriority(priority)) return { error: "Choose how urgent it is." };

  const common = where.startsWith("property:");
  const supabase = await createClient();
  const { data: id, error } = await supabase.rpc("create_maintenance_request", {
    _property: common ? where.slice("property:".length) : null,
    _unit: common ? null : where,
    _title: title,
    _details: str(formData, "details") || null,
    _category: category,
    _priority: priority,
  });
  if (error) return { error: friendly(error) };

  revalidatePortal();
  redirect(`/portal/maintenance/${id}`);
}

export async function setStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const status = str(formData, "status");
  if (!isStatus(status)) return { error: "Unknown status." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_maintenance_status", {
    _request: str(formData, "request_id"),
    _status: status,
    _note: str(formData, "note") || null,
  });
  if (error) return { error: friendly(error) };

  revalidatePortal();
  return { ok: "Updated." };
}

export async function comment(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const body = str(formData, "body");
  if (!body) return { error: "Write a message first." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("comment_on_maintenance", { _request: str(formData, "request_id"), _body: body });
  if (error) return { error: friendly(error) };

  revalidatePortal();
  return { ok: "Sent." };
}

export async function askApproval(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const cost = Number(str(formData, "cost").replace(/[,\s]/g, ""));
  if (!Number.isFinite(cost) || cost <= 0) return { error: "Enter the estimated cost, like 4500." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("request_maintenance_approval", {
    _request: str(formData, "request_id"),
    _cost: cost,
    _note: str(formData, "note") || null,
  });
  if (error) return { error: friendly(error) };

  revalidatePortal();
  return { ok: "Sent to the landlord for approval." };
}

export async function decideApproval(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const approve = str(formData, "decision") === "approve";

  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_maintenance_approval", {
    _request: str(formData, "request_id"),
    _approve: approve,
    _note: str(formData, "note") || null,
  });
  if (error) return { error: friendly(error) };

  revalidatePortal();
  return { ok: approve ? "Approved. The manager can go ahead." : "Declined." };
}
