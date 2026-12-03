import type { Membership } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { PropertyRow } from "@/components/portal/PropertyList";

/**
 * Properties visible in the manager portal: whole orgs for admins / org-wide managers,
 * specific properties for property-level managers.
 */
export async function getManagedProperties(memberships: Membership[]): Promise<PropertyRow[]> {
  const orgIds = [...new Set(memberships.filter((m) => m.property_id === null).map((m) => m.org_id))];
  const propertyIds = memberships.flatMap((m) => (m.property_id ? [m.property_id] : []));
  const filters = [
    orgIds.length && `org_id.in.(${orgIds.join(",")})`,
    propertyIds.length && `id.in.(${propertyIds.join(",")})`,
  ].filter(Boolean);
  if (filters.length === 0) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("properties")
    .select("id, name, city, address, units(status)")
    .or(filters.join(","))
    .order("name");
  if (error) throw error;
  return (data ?? []) as PropertyRow[];
}

/** Organisations the user can add properties to (admin or org-wide manager). */
export function orgsForNewProperties(memberships: Membership[]) {
  const seen = new Map<string, string>();
  for (const m of memberships) {
    if (m.property_id === null) seen.set(m.org_id, m.organizations?.name ?? "Organisation");
  }
  return [...seen].map(([id, name]) => ({ id, name }));
}
