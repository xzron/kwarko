import Link from "next/link";
import { LuBuilding2, LuChevronRight, LuMapPin } from "react-icons/lu";
import { Card, EmptyState } from "./ui";

export type PropertyRow = {
  id: string;
  name: string;
  city: string | null;
  address: string | null;
  units: { status: "vacant" | "occupied" | "maintenance" }[];
};

/** Property cards with an occupancy summary. Used by the manager, landlord and caretaker portals. */
export function PropertyList({ properties, emptyTitle, emptyText, hrefBase }: {
  properties: PropertyRow[];
  emptyTitle: string;
  emptyText?: string;
  /** When set, each card links to `${hrefBase}/${id}`. */
  hrefBase?: string;
}) {
  if (properties.length === 0) {
    return (
      <EmptyState icon={<LuBuilding2 size={22} />} title={emptyTitle}>
        {emptyText}
      </EmptyState>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {properties.map((p) => {
        const count = (s: PropertyRow["units"][number]["status"]) => p.units.filter((u) => u.status === s).length;
        const total = p.units.length;
        const occupied = count("occupied");
        const pct = total ? Math.round((occupied / total) * 100) : 0;
        const location = [p.address, p.city].filter(Boolean).join(", ");

        const card = (
          <Card className={`flex h-full flex-col gap-5 ${hrefBase ? "transition group-hover:border-clay-100 group-hover:shadow-md" : ""}`}>
            <div className="flex items-start gap-3">
              <span className="grid size-11 flex-none place-items-center rounded-2xl bg-clay-50 text-clay-500">
                <LuBuilding2 size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold">{p.name}</h3>
                <p className="flex items-center gap-1 truncate text-sm text-ink-faint">
                  <LuMapPin size={13} className="flex-none" />
                  {location || "No address yet"}
                </p>
              </div>
              {hrefBase && (
                <LuChevronRight className="mt-1 flex-none text-ink-faint transition group-hover:translate-x-0.5 group-hover:text-clay-500" />
              )}
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-ink-soft">Occupancy</span>
                <span className="font-semibold">{total ? `${pct}%` : "—"}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-sand-100">
                <div className="h-full rounded-full bg-leaf-600" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-2 text-center">
              {[
                ["Units", total],
                ["Vacant", count("vacant")],
                ["Repairs", count("maintenance")],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-sand-50 py-2">
                  <dt className="text-xs text-ink-faint">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        );

        return hrefBase ? (
          <Link key={p.id} href={`${hrefBase}/${p.id}`} className="group">
            {card}
          </Link>
        ) : (
          <div key={p.id}>{card}</div>
        );
      })}
    </div>
  );
}
