import type { Metadata } from "next";
import { requirePortal } from "@/lib/auth";
import { getPropertyName, PropertyView } from "@/components/portal/PropertyView";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: (await getPropertyName((await params).id)) ?? "Property" };
}

export default async function CaretakerPropertyPage({ params }: Params) {
  const memberships = await requirePortal("caretaker");
  return <PropertyView id={(await params).id} mode="caretaker" memberships={memberships} backHref="/portal/caretaker" />;
}
