import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LuArrowLeft, LuDoorOpen, LuMapPin } from "react-icons/lu";
import { requirePortal } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AddUnitsForm, PropertyDetailsForm, UnitRow, type Unit } from "@/components/portal/PropertyForms";
import { Card, EmptyState, StatCard } from "@/components/portal/ui";

type Params = { params: Promise<{ id: string }> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const kes = new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 });

async function getProperty(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  // RLS returns nothing if the user has no role on this property.
  const { data, error } = await supabase
    .from("properties")
    .select("id, name, city, address, organizations(name), units(id, label, unit_type, monthly_rent, status)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as unknown as
    | {
        id: string;
        name: string;
        city: string | null;
        address: string | null;
        organizations: { name: string } | null;
        units: Unit[];
      }
    | null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const property = await getProperty((await params).id);
  return { title: property?.name ?? "Property" };
}

export default async function PropertyPage({ params }: Params) {
  await requirePortal("manager");
  const property = await getProperty((await params).id);
  if (!property) notFound();

  const units = [...property.units]
    .map((u) => ({ ...u, monthly_rent: u.monthly_rent == null ? null : Number(u.monthly_rent) }))
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  const occupied = units.filter((u) => u.status === "occupied");
  const vacant = units.filter((u) => u.status === "vacant").length;
  const rentRoll = units.reduce((sum, u) => sum + (u.monthly_rent ?? 0), 0);
  const collectable = occupied.reduce((sum, u) => sum + (u.monthly_rent ?? 0), 0);
  const location = [property.address, property.city].filter(Boolean).join(", ");

  return (
    <>
      <Link
        href="/portal/manager/properties"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-clay-600"
      >
        <LuArrowLeft size={16} /> All properties
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{property.name}</h1>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <LuMapPin size={15} /> {location || "No address yet"}
          </span>
          {property.organizations?.name && <span className="text-ink-faint">· {property.organizations.name}</span>}
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Units" value={units.length} hint={`${vacant} vacant`} tone="honey" />
        <StatCard
          label="Occupancy"
          value={units.length ? `${Math.round((occupied.length / units.length) * 100)}%` : "—"}
          hint={`${occupied.length} of ${units.length} occupied`}
          tone="leaf"
        />
        <StatCard label="Rent from occupied" value={kes.format(collectable)} hint="per month" tone="leaf" />
        <StatCard label="Full rent roll" value={kes.format(rentRoll)} hint="if every unit is let" tone="clay" />
      </div>

      <Card className="mb-8">
        <h2 className="mb-4 text-lg font-semibold">Add units</h2>
        <AddUnitsForm propertyId={property.id} />
      </Card>

      <Card className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Units</h2>
          <span className="text-sm text-ink-faint">{units.length} total</span>
        </div>
        {units.length === 0 ? (
          <EmptyState icon={<LuDoorOpen size={22} />} title="No units yet">
            Add the units in this property above — one at a time, or a whole floor with a range like A1-A12.
          </EmptyState>
        ) : (
          <ul className="-mx-4 flex flex-col divide-y divide-sand-100">
            {units.map((u) => (
              <UnitRow key={u.id} unit={u} propertyId={property.id} />
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-semibold">Property details</h2>
        <PropertyDetailsForm property={property} />
      </Card>
    </>
  );
}
