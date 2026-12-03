import type { Metadata } from "next";
import { requirePortal } from "@/lib/auth";
import { getManagedProperties, orgsForNewProperties } from "@/lib/queries";
import { CreatePropertyForm } from "@/components/portal/Forms";
import { PropertyList } from "@/components/portal/PropertyList";
import { Card, PageHeader } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Properties" };

export default async function PropertiesPage() {
  const memberships = await requirePortal("manager");
  const properties = await getManagedProperties(memberships);
  const orgs = orgsForNewProperties(memberships);

  return (
    <>
      <PageHeader title="Properties" subtitle="Your buildings and their units. Open one to manage it." />

      {orgs.length > 0 && (
        <Card className="mb-8">
          <h2 className="mb-4 text-lg font-semibold">Add a property</h2>
          <CreatePropertyForm orgs={orgs} />
        </Card>
      )}

      <PropertyList
        properties={properties}
        hrefBase="/portal/manager/properties"
        emptyTitle="No properties yet"
        emptyText="Add your first property above, then open it to add units."
      />
    </>
  );
}
