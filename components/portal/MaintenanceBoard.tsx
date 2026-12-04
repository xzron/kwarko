import Link from "next/link";
import { LuChevronRight, LuCircleCheck, LuHourglass, LuTriangleAlert, LuWrench } from "react-icons/lu";
import { createClient } from "@/lib/supabase/server";
import {
  APPROVAL,
  categoryInfo,
  PRIORITY_TONE,
  STATUS,
  timeAgo,
  type ApprovalStatus,
  type MaintenanceCategory,
  type MaintenancePriority,
  type MaintenanceStatus,
} from "@/lib/maintenance";
import { NewRequestForm, type PlaceOption } from "./Maintenance";
import { Badge, cx, EmptyState, StatCard } from "./ui";

export type RequestRow = {
  id: string;
  title: string;
  category: MaintenanceCategory;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  approval_status: ApprovalStatus | null;
  estimated_cost: number | null;
  created_at: string;
  updated_at: string;
  property_id: string;
  units: { label: string } | null;
  properties: { name: string } | null;
  tenants: { full_name: string } | null;
};

const SELECT =
  "id, title, category, priority, status, approval_status, estimated_cost, created_at, updated_at, property_id, " +
  "units(label), properties(name), tenants(full_name)";

const PRIORITY_ORDER: Record<MaintenancePriority, number> = { urgent: 0, normal: 1, low: 2 };

/** Requests on the given properties (RLS decides what the user may actually see). */
export async function getRequestsForProperties(propertyIds: string[]) {
  if (propertyIds.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("maintenance_requests")
    .select(SELECT)
    .in("property_id", propertyIds)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as RequestRow[];
}

/** Requests a tenant can see: for their tenant records, or that they reported. */
export async function getRequestsForTenant(userId: string, tenantIds: string[]) {
  const supabase = await createClient();
  const filters = [`reported_by.eq.${userId}`, tenantIds.length && `tenant_id.in.(${tenantIds.join(",")})`].filter(Boolean);
  const { data, error } = await supabase
    .from("maintenance_requests")
    .select(SELECT)
    .or(filters.join(","))
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as RequestRow[];
}

/** Units of the properties (plus a "common area" per property) for the report form. */
export async function getPlaces(properties: { id: string; name: string }[]): Promise<PlaceOption[]> {
  if (properties.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("units")
    .select("id, label, property_id")
    .in(
      "property_id",
      properties.map((p) => p.id),
    );
  if (error) throw error;
  const units = (data ?? []).sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  return properties.flatMap((p) => [
    ...units.filter((u) => u.property_id === p.id).map((u) => ({ value: u.id, label: `Unit ${u.label}`, group: p.name })),
    { value: `property:${p.id}`, label: "Common area (gate, stairs, water tank…)", group: p.name },
  ]);
}

/** Open work first (urgent → oldest), then the rest by most recent. */
export function sortRequests(rows: RequestRow[]) {
  const active = (r: RequestRow) => r.status === "open" || r.status === "in_progress";
  return [...rows].sort((a, b) => {
    if (active(a) !== active(b)) return active(a) ? -1 : 1;
    if (active(a)) {
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.created_at.localeCompare(b.created_at);
    }
    return b.updated_at.localeCompare(a.updated_at);
  });
}

export function RequestList({ rows, showTenant = true, empty }: {
  rows: RequestRow[];
  showTenant?: boolean;
  empty: { title: string; text: string };
}) {
  if (rows.length === 0) {
    return (
      <EmptyState icon={<LuWrench size={22} />} title={empty.title}>
        {empty.text}
      </EmptyState>
    );
  }
  return (
    <ul className="overflow-hidden rounded-3xl border border-sand-200 bg-white divide-y divide-sand-100">
      {rows.map((r) => {
        const cat = categoryInfo(r.category);
        const done = r.status === "resolved" || r.status === "cancelled";
        return (
          <li key={r.id}>
            <Link
              href={`/portal/maintenance/${r.id}`}
              className="group flex items-center gap-4 px-5 py-4 transition hover:bg-sand-50"
            >
              <span
                className={cx("grid size-11 flex-none place-items-center rounded-2xl text-xl", done ? "bg-sand-100 grayscale" : "bg-clay-50")}
                aria-hidden
              >
                {cat.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <div className={cx("truncate font-semibold group-hover:text-clay-600", done && "text-ink-soft")}>{r.title}</div>
                <div className="truncate text-sm text-ink-faint">
                  {r.properties?.name} · {r.units ? `Unit ${r.units.label}` : "Common area"}
                  {showTenant && r.tenants && ` · ${r.tenants.full_name}`} · {timeAgo(r.created_at)}
                </div>
              </div>
              <div className="hidden flex-none flex-wrap justify-end gap-1.5 sm:flex">
                {r.priority === "urgent" && !done && <Badge tone={PRIORITY_TONE.urgent}>Urgent</Badge>}
                {r.approval_status && !done && (
                  <Badge tone={APPROVAL[r.approval_status].tone}>{APPROVAL[r.approval_status].label}</Badge>
                )}
                <Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Badge>
              </div>
              <LuChevronRight size={18} className="flex-none text-ink-faint" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Staff view: stats, Open/Done tabs, list, and the "Log a repair" form. */
export function MaintenanceBoard({ rows, view, basePath, places }: {
  rows: RequestRow[];
  view: "open" | "done";
  basePath: string;
  /** Omit to hide the report form (landlords). */
  places?: PlaceOption[];
}) {
  const open = rows.filter((r) => r.status === "open" || r.status === "in_progress");
  const done = rows.filter((r) => r.status === "resolved" || r.status === "cancelled");
  const urgent = open.filter((r) => r.priority === "urgent").length;
  const awaiting = open.filter((r) => r.approval_status === "pending").length;
  const fixedThisMonth = done.filter(
    (r) => r.status === "resolved" && r.updated_at.slice(0, 7) === new Date().toISOString().slice(0, 7),
  ).length;

  return (
    <>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open" icon={<LuWrench size={22} />} value={open.length} hint={`${open.filter((r) => r.status === "in_progress").length} being fixed`} tone="honey" />
        <StatCard label="Urgent" icon={<LuTriangleAlert size={22} />} value={urgent} tone="clay" />
        <StatCard label="Awaiting landlord" icon={<LuHourglass size={22} />} value={awaiting} tone="honey" />
        <StatCard label="Fixed this month" icon={<LuCircleCheck size={22} />} value={fixedThisMonth} tone="leaf" />
      </div>

      {places && (
        <div className="mb-6">
          <NewRequestForm places={places} />
        </div>
      )}

      <div className="mb-4 inline-flex gap-1 rounded-2xl bg-sand-100 p-1">
        {(
          [
            ["open", `Open (${open.length})`],
            ["done", `Done (${done.length})`],
          ] as const
        ).map(([v, label]) => (
          <Link
            key={v}
            href={v === "open" ? basePath : `${basePath}?view=done`}
            aria-current={view === v ? "page" : undefined}
            className={cx(
              "rounded-xl px-4 py-1.5 text-sm font-semibold transition",
              view === v ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink",
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      <RequestList
        rows={sortRequests(view === "open" ? open : done)}
        empty={
          view === "open"
            ? { title: "Nothing to fix right now", text: "New repair requests from tenants and caretakers show up here." }
            : { title: "Nothing finished yet", text: "Fixed and cancelled requests are kept here." }
        }
      />
    </>
  );
}
