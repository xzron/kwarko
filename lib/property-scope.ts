import type { MemberRole, Membership } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/** Properties the user holds a property-level role on (e.g. caretaker, landlord), with names. */
export async function propertiesForRole(memberships: Membership[], role: MemberRole) {
  const ids = [...new Set(memberships.filter((m) => m.role === role && m.property_id).map((m) => m.property_id!))];
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("properties").select("id, name").in("id", ids).order("name");
  if (error) throw error;
  return (data ?? []) as { id: string; name: string }[];
}
