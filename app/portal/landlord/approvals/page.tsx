import type { Metadata } from "next";
import { requirePortal } from "@/lib/auth";
import { propertiesForRole } from "@/lib/property-scope";
import { getRequestsForProperties, RequestList, sortRequests } from "@/components/portal/MaintenanceBoard";
import { PageHeader } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Maintenance approvals" };

export default async function LandlordApprovalsPage() {
  const memberships = await requirePortal("landlord");
  const properties = await propertiesForRole(memberships, "landlord");
  const rows = await getRequestsForProperties(properties.map((p) => p.id));

  const waiting = rows.filter((r) => r.approval_status === "pending");
  const others = sortRequests(rows.filter((r) => r.approval_status !== "pending"));

  return (
    <>
      <PageHeader
        title="Maintenance approvals"
        subtitle="Repairs that need your go-ahead before money is spent, and everything else being fixed."
      />

      <h2 className="mb-3 text-lg font-semibold">Waiting for you ({waiting.length})</h2>
      <div className="mb-10">
        <RequestList
          rows={waiting}
          empty={{
            title: "Nothing to approve",
            text: "When your manager needs approval for a repair's cost, it will show here.",
          }}
        />
      </div>

      <h2 className="mb-3 text-lg font-semibold">All repairs</h2>
      <RequestList
        rows={others}
        empty={{ title: "No repairs yet", text: "Repairs reported on your properties will show here." }}
      />
    </>
  );
}
