import type { Metadata } from "next";
import Link from "next/link";
import { LuPlus } from "react-icons/lu";
import { firstName, getProfile, requirePortal } from "@/lib/auth";
import { getManagedProperties } from "@/lib/queries";
import { PropertyList } from "@/components/portal/PropertyList";
import { buttonClass, PageHeader, StatCard } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Management" };

export default async function ManagerPortal() {
  const [memberships, profile] = await Promise.all([requirePortal("manager"), getProfile()]);
  const properties = await getManagedProperties(memberships);

  const units = properties.flatMap((p) => p.units);
  const occupied = units.filter((u) => u.status === "occupied").length;
  const vacant = units.filter((u) => u.status === "vacant").length;

  return (
    <>
      <PageHeader
        title={`Habari, ${firstName(profile)} 👋`}
        subtitle="Here's how your properties are doing today."
        actions={
          <Link href="/portal/manager/properties" className={buttonClass.primary}>
            <LuPlus size={16} /> Add property
          </Link>
        }
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="Properties" value={properties.length} tone="clay" />
        <StatCard label="Units" value={units.length} hint={`${vacant} vacant`} tone="honey" />
        <StatCard
          label="Occupancy"
          value={units.length ? `${Math.round((occupied / units.length) * 100)}%` : "—"}
          hint={`${occupied} of ${units.length} occupied`}
          tone="leaf"
        />
      </div>

      <h2 className="mb-4 text-lg font-semibold">Your properties</h2>
      <PropertyList
        properties={properties}
        hrefBase="/portal/manager/properties"
        emptyTitle="No properties yet"
        emptyText="Use “Add property” to create your first one, then add its units."
      />
    </>
  );
}
