"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { IconType } from "react-icons";
import {
  LuBuilding2,
  LuClipboardCheck,
  LuFileText,
  LuHouse,
  LuMenu,
  LuUserCog,
  LuUsers,
  LuWallet,
  LuWrench,
  LuX,
} from "react-icons/lu";
import type { Portal } from "@/lib/auth";
import { PORTAL_NAV, type NavIcon } from "@/lib/portal-nav";
import { cx } from "./ui";
import { UserMenu } from "./UserMenu";

const ICONS: Record<NavIcon, IconType> = {
  home: LuHouse,
  building: LuBuilding2,
  users: LuUsers,
  wallet: LuWallet,
  tool: LuWrench,
  file: LuFileText,
  team: LuUserCog,
  clipboard: LuClipboardCheck,
};

type Props = {
  portals: { id: Portal; label: string }[];
  user: { name: string; email: string };
};

function Logo() {
  return (
    <Link href="/portal" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-ink">
      <span className="grid size-9 place-items-center rounded-xl bg-clay-500 text-white">
        <LuHouse size={18} />
      </span>
      Kwarko
    </Link>
  );
}

export function Sidebar({ portals, user }: Props) {
  const pathname = usePathname();
  // The mobile drawer remembers the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  const current = portals.find((p) => pathname === `/portal/${p.id}` || pathname.startsWith(`/portal/${p.id}/`));
  // Pages outside a portal (e.g. /portal/settings) keep showing the first portal's sections.
  const navPortal = current ?? portals[0];
  const nav = navPortal ? PORTAL_NAV[navPortal.id] : [];

  return (
    <>
      {/* Top header: menu + logo on mobile, current portal on desktop, account menu on the right */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-sand-200 bg-sand-50/85 px-4 py-3 backdrop-blur sm:px-8 lg:ml-72 lg:pr-10">
        <button
          onClick={() => setOpenOn(pathname)}
          aria-label="Open menu"
          className="grid size-10 place-items-center rounded-xl text-ink hover:bg-sand-100 lg:hidden"
        >
          <LuMenu size={22} />
        </button>
        <div className="lg:hidden">
          <Logo />
        </div>
        {current && (
          <span className="hidden rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ink-soft lg:inline">
            {current.label} portal
          </span>
        )}
        <div className="ml-auto">
          <UserMenu user={user} />
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-[2px] lg:hidden" onClick={() => setOpenOn(null)} aria-hidden />
      )}

      <aside
        aria-label="Portal navigation"
        className={cx(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-6 border-r border-sand-200 bg-sand-100 px-4 py-6 transition-transform duration-200",
          open ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex items-center justify-between px-2">
          <Logo />
          <button
            onClick={() => setOpenOn(null)}
            aria-label="Close menu"
            className="grid size-9 place-items-center rounded-xl text-ink-soft hover:bg-sand-200 lg:hidden"
          >
            <LuX size={20} />
          </button>
        </div>

        {portals.length > 1 && (
          <div className="flex flex-wrap gap-1 rounded-2xl bg-sand-200/70 p-1" role="tablist" aria-label="Switch portal">
            {portals.map((p) => {
              const active = current?.id === p.id;
              return (
                <Link
                  key={p.id}
                  href={`/portal/${p.id}`}
                  role="tab"
                  aria-selected={active}
                  className={cx(
                    "flex-1 rounded-xl px-3 py-1.5 text-center text-xs font-semibold transition",
                    active ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {p.label}
                </Link>
              );
            })}
          </div>
        )}

        <nav className="flex flex-1 flex-col gap-1">
          {nav.map((item) => {
            const Icon = ICONS[item.icon];
            if (!item.href) {
              return (
                <span
                  key={item.label}
                  aria-disabled
                  className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-medium text-ink-faint"
                >
                  <Icon size={19} />
                  {item.label}
                  <span className="ml-auto rounded-full bg-sand-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-faint">
                    Soon
                  </span>
                </span>
              );
            }
            // Overview links match exactly; sections also match their sub-pages.
            const isOverview = item.href === `/portal/${navPortal?.id}`;
            const active = pathname === item.href || (!isOverview && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-medium transition",
                  active ? "bg-white text-clay-600 shadow-sm" : "text-ink-soft hover:bg-sand-200/70 hover:text-ink",
                )}
              >
                <Icon size={19} className={active ? "text-clay-500" : undefined} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
