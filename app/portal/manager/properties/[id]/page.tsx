import type { Metadata } from "next";
import { requirePortal } from "@/lib/auth";
import { getPropertyName, PropertyView } from "@/components/portal/PropertyView";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: (await getPropertyName((await params).id)) ?? "Property" };
}

export default async function ManagerPropertyPage({ params }: Params) {
  const memberships = await requirePortal("manager");
  return (
    <PropertyView
      id={(await params).id}
      mode="manager"
      memberships={memberships}
      backHref="/portal/manager/properties"
    />
  );
}
