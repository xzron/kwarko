import type { Metadata } from "next";
import { requirePortal, requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getRequestsForTenant, RequestList, sortRequests } from "@/components/portal/MaintenanceBoard";
import { NewRequestForm } from "@/components/portal/Maintenance";
import { PageHeader } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Repairs" };

type LeaseRow = {
  status: "draft" | "active" | "ended";
  tenant_id: string;
  units: { id: string; label: string; properties: { name: string } | null } | null;
};

export default async function TenantRepairsPage() {
  const [, user] = await Promise.all([requirePortal("tenant"), requireUser()]);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leases")
    .select("status, tenant_id, units(id, label, properties(name)), tenants!inner(user_id)")
    .eq("tenants.user_id", user.id);
  if (error) throw error;
  const leases = (data ?? []) as unknown as LeaseRow[];

  const places = leases
    .filter((l) => l.status === "active" && l.units)
    .map((l) => ({
      value: l.units!.id,
      label: `Unit ${l.units!.label}`,
      group: l.units!.properties?.name ?? "My home",
    }));
  const rows = sortRequests(await getRequestsForTenant(user.id, [...new Set(leases.map((l) => l.tenant_id))]));

  return (
    <>
      <PageHeader
        title="Repairs"
        subtitle="Something broken at home? Tell your caretaker here and follow the progress."
      />
      {places.length > 0 && (
        <div className="mb-8">
          <NewRequestForm places={places} forTenant />
        </div>
      )}
      <RequestList
        rows={rows}
        showTenant={false}
        empty={{
          title: "No repairs reported",
          text: places.length
            ? "When something needs fixing, report it above. You'll see updates here."
            : "Once your lease is set up you can report repairs here.",
        }}
      />
    </>
  );
}
