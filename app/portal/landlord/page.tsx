import type { Metadata } from "next";
import { firstName, getProfile, requirePortal } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PropertyList, type PropertyRow } from "@/components/portal/PropertyList";
import { PageHeader } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Landlord" };

export default async function LandlordPortal() {
  const [memberships, profile] = await Promise.all([requirePortal("landlord"), getProfile()]);
  const propertyIds = memberships.flatMap((m) => (m.property_id ? [m.property_id] : []));

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("properties")
    .select("id, name, city, address, units(status)")
    .in("id", propertyIds)
    .order("name");
  if (error) throw error;

  return (
    <>
      <PageHeader title={`Habari, ${firstName(profile)} 👋`} subtitle="An overview of the properties you own." />
      <PropertyList properties={(data ?? []) as PropertyRow[]} emptyTitle="No properties linked yet" emptyText="Your property manager will link your properties to this account." />
    </>
  );
}
