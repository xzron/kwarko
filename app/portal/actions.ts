"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string } | undefined;

/** Ends the session. The caller does a full page load to /login (different stylesheet stack). */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}

export async function createOrganization(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Give your organisation a name." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_organization", { _name: name });
  if (error) return { error: error.message };

  revalidatePath("/portal", "layout");
  redirect("/portal/manager");
}

export async function createProperty(_prev: FormState, formData: FormData): Promise<FormState> {
  const org_id = String(formData.get("org_id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim() || null;
  const address = String(formData.get("address") ?? "").trim() || null;
  if (!org_id || !name) return { error: "Property name is required." };

  const supabase = await createClient();
  // RLS rejects this unless the user is an admin or org-wide manager of org_id.
  const { data, error } = await supabase
    .from("properties")
    .insert({ org_id, name, city, address })
    .select("id")
    .single();
  if (error) return { error: error.message };

  // Straight to the new property so units can be added next.
  revalidatePath("/portal/manager", "layout");
  redirect(`/portal/manager/properties/${data.id}`);
}

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState & { saved?: boolean }> {
  const full_name = String(formData.get("full_name") ?? "").trim() || null;
  const phone = String(formData.get("phone") ?? "").trim() || null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You're signed out. Please log in again." };

  // RLS only lets users update their own profile row.
  const { error } = await supabase.from("profiles").update({ full_name, phone }).eq("id", user.id);
  if (error) return { error: error.message };

  revalidatePath("/portal", "layout");
  return { saved: true };
}
