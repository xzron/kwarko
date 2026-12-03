import type { Metadata } from "next";
import { firstName, getProfile, requirePortal } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CreatePropertyForm } from "@/components/portal/Forms";
import { PropertyList, type PropertyRow } from "@/components/portal/PropertyList";
import { Card, PageHeader, StatCard } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Management" };

export default async function ManagerPortal() {
  const [memberships, profile] = await Promise.all([requirePortal("manager"), getProfile()]);
  const supabase = await createClient();

  // Org-wide admins/managers see the whole org; property managers see their properties.
  const orgWide = memberships.filter((m) => m.property_id === null);
  const orgIds = [...new Set(orgWide.map((m) => m.org_id))];
  const propertyIds = memberships.flatMap((m) => (m.property_id ? [m.property_id] : []));
  const filters = [
    orgIds.length && `org_id.in.(${orgIds.join(",")})`,
    propertyIds.length && `id.in.(${propertyIds.join(",")})`,
  ].filter(Boolean);

  const { data, error } = await supabase
    .from("properties")
    .select("id, name, city, address, units(status)")
    .or(filters.join(","))
    .order("name");
  if (error) throw error;

  const properties = (data ?? []) as PropertyRow[];
  const units = properties.flatMap((p) => p.units);
  const occupied = units.filter((u) => u.status === "occupied").length;
  const vacant = units.filter((u) => u.status === "vacant").length;
  const orgs = orgWide.map((m) => ({ id: m.org_id, name: m.organizations?.name ?? "Organisation" }));

  return (
    <>
      <PageHeader title={`Habari, ${firstName(profile)} 👋`} subtitle="Here's how your properties are doing today." />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="Properties" value={properties.length} tone="clay" />
        <StatCard label="Units" value={units.length} hint={`${vacant} vacant`} tone="honey" />
        <StatCard
          label="Occupancy"
          value={units.length ? `${Math.round((occupied / units.length) * 100)}%` : "—"}
          hint={`${occupied} of ${units.length} occupied`}
          tone="leaf"
        />
      </div>

      {orgs.length > 0 && (
        <Card className="mb-8">
          <h2 className="mb-4 text-lg font-semibold">Add a property</h2>
          <CreatePropertyForm orgs={orgs} />
        </Card>
      )}

      <h2 className="mb-4 text-lg font-semibold">Your properties</h2>
      <PropertyList
        properties={properties}
        emptyTitle="No properties yet"
        emptyText="Add your first property above, then you'll be able to add units and tenants."
      />
    </>
  );
}
