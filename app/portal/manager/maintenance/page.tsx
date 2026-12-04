import type { Metadata } from "next";
import { requirePortal } from "@/lib/auth";
import { getManagedProperties } from "@/lib/queries";
import { getPlaces, getRequestsForProperties, MaintenanceBoard } from "@/components/portal/MaintenanceBoard";
import { PageHeader } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Maintenance" };

type Props = { searchParams: Promise<{ view?: string }> };

export default async function ManagerMaintenancePage({ searchParams }: Props) {
  const view = (await searchParams).view === "done" ? "done" : "open";
  const memberships = await requirePortal("manager");
  const properties = await getManagedProperties(memberships);
  const [rows, places] = await Promise.all([
    getRequestsForProperties(properties.map((p) => p.id)),
    getPlaces(properties),
  ]);

  return (
    <>
      <PageHeader title="Maintenance" subtitle="Repairs reported by tenants and caretakers across your properties." />
      <MaintenanceBoard rows={rows} view={view} basePath="/portal/manager/maintenance" places={places} />
    </>
  );
}
