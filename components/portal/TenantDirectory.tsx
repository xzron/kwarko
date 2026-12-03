"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LuCircleCheck, LuMail, LuPhone, LuSearch, LuUsers } from "react-icons/lu";
import { formatKenyanPhone } from "@/lib/phone";
import { Badge, EmptyState, inputClass } from "./ui";

export type TenantRow = {
  /** Lease id: rows link to the tenant's statement. */
  key: string;
  name: string;
  email: string;
  phone: string | null;
  hasPortal: boolean;
  propertyId: string;
  propertyName: string;
  unitLabel: string;
  monthlyRent: number | null;
  startDate: string | null;
  endDate: string | null;
  state: "active" | "ended";
};

const kes = new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", year: "numeric" });
const STATE = {
  active: { label: "Active", tone: "leaf" },
  ended: { label: "Ended", tone: "sand" },
} as const;

function initials(name: string, email: string) {
  return (name || email)
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]!.toUpperCase())
    .join("");
}

/** Searchable list of tenants (by name, email, phone, property or unit). */
export function TenantDirectory({ rows, emptyTitle, emptyText }: { rows: TenantRow[]; emptyTitle: string; emptyText: string }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.name, r.email, r.phone ?? "", formatKenyanPhone(r.phone).replace(/\s/g, ""), r.propertyName, r.unitLabel].some(
        (v) => v.toLowerCase().includes(q.replace(/\s/g, "")) || v.toLowerCase().includes(q),
      ),
    );
  }, [rows, query]);

  if (rows.length === 0) {
    return (
      <EmptyState icon={<LuUsers size={22} />} title={emptyTitle}>
        {emptyText}
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative max-w-md">
        <LuSearch size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, phone, property or unit"
          aria-label="Search tenants"
          className={`${inputClass} pl-11`}
        />
      </div>

      <div className="overflow-hidden rounded-3xl border border-sand-200 bg-white">
        {filtered.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-ink-faint">No tenants match “{query}”.</p>
        ) : (
          <ul className="divide-y divide-sand-100">
            {filtered.map((t) => (
              <li key={t.key} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="grid size-11 flex-none place-items-center rounded-full bg-clay-100 text-sm font-bold text-clay-700">
                    {initials(t.name, t.email)}
                  </span>
                  <div className="min-w-0">
                    <Link
                      href={`/portal/leases/${t.key}`}
                      className="flex items-center gap-1.5 truncate font-semibold hover:text-clay-600"
                    >
                      {t.name || t.email}
                      {t.hasPortal && (
                        <LuCircleCheck size={14} className="flex-none text-leaf-600" aria-label="On tenant portal" />
                      )}
                    </Link>
                    <div className="flex flex-wrap gap-x-3 text-sm text-ink-faint">
                      {t.phone && (
                        <a href={`tel:${t.phone}`} className="inline-flex items-center gap-1 hover:text-clay-600">
                          <LuPhone size={13} /> {formatKenyanPhone(t.phone)}
                        </a>
                      )}
                      {t.email && (
                        <span className="inline-flex items-center gap-1">
                          <LuMail size={13} /> {t.email}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-sm sm:w-48">
                  <Link href={`/portal/manager/properties/${t.propertyId}`} className="font-semibold hover:text-clay-600">
                    {t.propertyName}
                  </Link>
                  <div className="text-ink-faint">Unit {t.unitLabel}</div>
                </div>

                <div className="text-sm sm:w-44">
                  <div className="font-semibold">{t.monthlyRent != null ? kes.format(t.monthlyRent) : "—"}</div>
                  <div className="text-ink-faint">
                    {t.state === "ended" && t.endDate
                      ? `Left ${date.format(new Date(t.endDate))}`
                      : t.startDate
                        ? `Since ${date.format(new Date(t.startDate))}`
                        : ""}
                  </div>
                </div>

                <div className="sm:w-20 sm:text-right">
                  <Badge tone={STATE[t.state].tone}>{STATE[t.state].label}</Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
