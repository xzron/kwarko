import type { Metadata } from "next";
import { requirePortal } from "@/lib/auth";
import { propertiesForRole } from "@/lib/property-scope";
import { getPlaces, getRequestsForProperties, MaintenanceBoard } from "@/components/portal/MaintenanceBoard";
import { PageHeader } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Maintenance jobs" };

type Props = { searchParams: Promise<{ view?: string }> };

export default async function CaretakerMaintenancePage({ searchParams }: Props) {
  const view = (await searchParams).view === "done" ? "done" : "open";
  const memberships = await requirePortal("caretaker");
  const properties = await propertiesForRole(memberships, "caretaker");
  const [rows, places] = await Promise.all([
    getRequestsForProperties(properties.map((p) => p.id)),
    getPlaces(properties),
  ]);

  return (
    <>
      <PageHeader
        title="Maintenance jobs"
        subtitle="Fix what tenants report, and log anything you spot yourself."
      />
      <MaintenanceBoard rows={rows} view={view} basePath="/portal/caretaker/maintenance" places={places} />
    </>
  );
}
