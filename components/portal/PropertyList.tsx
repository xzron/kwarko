import Link from "next/link";
import { LuBuilding2, LuChevronRight, LuMapPin } from "react-icons/lu";
import { cx, EmptyState } from "./ui";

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
    <div className="grid gap-5 md:grid-cols-2">
      {properties.map((p) => {
        const count = (s: PropertyRow["units"][number]["status"]) => p.units.filter((u) => u.status === s).length;
        const total = p.units.length;
        const occupied = count("occupied");
        const pct = total ? Math.round((occupied / total) * 100) : 0;
        const location = [p.address, p.city].filter(Boolean).join(", ");

        const card = (
          <div
            className={cx(
              "flex h-full flex-col gap-5 rounded-3xl border border-sand-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(47,36,28,0.04)]",
              hrefBase && "transition group-hover:-translate-y-0.5 group-hover:border-clay-100 group-hover:shadow-lg",
            )}
          >
            <div className="flex items-start gap-4">
              <BuildingTile id={p.id} />
              <div className="min-w-0 flex-1 pt-2">
                <h3 className="truncate text-lg font-semibold tracking-tight">{p.name}</h3>
                <p className="mt-2 flex items-center gap-1.5 truncate text-[15px] text-ink-soft">
                  <LuMapPin size={14} className="flex-none text-ink-faint" />
                  {location || "No address yet"}
                </p>
              </div>
              {hrefBase && (
                <span className="mt-1 grid size-8 flex-none place-items-center rounded-full bg-sand-50 text-ink-soft transition group-hover:bg-clay-500 group-hover:text-white">
                  <LuChevronRight size={16} />
                </span>
              )}
            </div>

            <div>
              <div className="mb-2 text-sm font-semibold">Occupancy</div>
              <div className="flex items-center gap-3">
                <div
                  className="h-2 flex-1 overflow-hidden rounded-full bg-sand-100"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${p.name} occupancy`}
                >
                  <div className="h-full rounded-full bg-leaf-600" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-10 text-right text-sm font-semibold tabular-nums">{total ? `${pct}%` : "—"}</span>
              </div>
            </div>

            <dl className="grid grid-cols-3 divide-x divide-sand-200 text-center">
              {[
                ["Units", total],
                ["Vacant", count("vacant")],
                ["Repairs", count("maintenance")],
              ].map(([label, value]) => (
                <div key={label} className="py-1">
                  <dt className="text-sm text-ink-soft">{label}</dt>
                  <dd className="mt-0.5 text-lg font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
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

// Properties have no photos yet, so each one gets a stock building picked from its id.
const STOCK_PHOTOS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/images/img_${n}.jpg`);

function stockPhoto(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return STOCK_PHOTOS[h % STOCK_PHOTOS.length];
}

function BuildingTile({ id }: { id: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={stockPhoto(id)}
      alt=""
      loading="lazy"
      className="h-20 w-[106px] flex-none rounded-xl bg-sand-100 object-cover shadow-[0_1px_2px_rgba(47,36,28,0.08)]"
    />
  );
}
