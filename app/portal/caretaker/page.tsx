import type { Metadata } from "next";
import { firstName, getProfile, requirePortal } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PropertyList, type PropertyRow } from "@/components/portal/PropertyList";
import { PageHeader } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Caretaker" };

export default async function CaretakerPortal() {
  const [memberships, profile] = await Promise.all([requirePortal("caretaker"), getProfile()]);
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
      <PageHeader title={`Habari, ${firstName(profile)} 👋`} subtitle="The properties you look after. Open one to move tenants in or out." />
      <PropertyList properties={(data ?? []) as PropertyRow[]} hrefBase="/portal/caretaker/properties" emptyTitle="No properties assigned yet" emptyText="Your property manager will assign you to the properties you look after." />
    </>
  );
}
