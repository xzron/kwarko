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
    <Link href="/portal" className="flex items-center gap-3 text-[19px] font-semibold tracking-tight text-ink">
      <span className="grid size-11 place-items-center rounded-[14px] bg-gradient-to-br from-[#e8743f] to-[#c9502a] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_10px_-4px_rgba(196,85,45,0.6)]">
        {/* Solid house with a door */}
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
          <path
            d="M12 3.2 2.6 10.4a1 1 0 0 0 1.2 1.6l.7-.5V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-7.5l.7.5a1 1 0 0 0 1.2-1.6Z"
            fill="#fff4ec"
          />
          <path d="M10 21v-5.2a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V21Z" fill="#d75f30" />
        </svg>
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
      <header className="sticky top-0 z-30 flex items-center gap-3 bg-sand-50/70 px-4 py-3 backdrop-blur sm:px-8 lg:ml-72 lg:px-12 lg:py-4">
        <button
          onClick={() => setOpenOn(pathname)}
          aria-label="Open menu"
          className="grid size-10 place-items-center rounded-xl text-ink hover:bg-sand-100 lg:hidden"
        >
          <LuMenu size={22} />
        </button>
        {current && (
          <span className="hidden text-sm font-medium uppercase tracking-wide text-ink-soft lg:inline">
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
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-6 overflow-hidden border-r border-sand-200 bg-gradient-to-b from-sand-100 to-[#f9e9dd] px-4 py-6 transition-transform duration-200",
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
          <div className="flex flex-wrap gap-1 rounded-full bg-sand-200/60 p-1" role="tablist" aria-label="Switch portal">
            {portals.map((p) => {
              const active = current?.id === p.id;
              return (
                <Link
                  key={p.id}
                  href={`/portal/${p.id}`}
                  role="tab"
                  aria-selected={active}
                  className={cx(
                    "flex-1 rounded-full px-4 py-2.5 text-center text-[15px] transition",
                    active
                      ? "bg-white font-medium text-ink shadow-[0_1px_2px_rgba(47,36,28,0.06),0_6px_16px_-10px_rgba(47,36,28,0.3)]"
                      : "font-normal text-ink-soft hover:text-ink",
                  )}
                >
                  {p.label}
                </Link>
              );
            })}
          </div>
        )}

        <nav className="relative z-10 flex flex-1 flex-col gap-1">
          {nav.map((item) => {
            const Icon = ICONS[item.icon];
            if (!item.href) {
              return (
                <span
                  key={item.label}
                  aria-disabled
                  className="flex items-center gap-3.5 rounded-2xl px-4 py-3 text-[15px] font-medium text-ink-faint"
                >
                  <Icon size={19} />
                  {item.label}
                  <span className="ml-auto rounded-full bg-sand-200/80 px-2.5 py-0.5 text-xs font-medium text-ink-faint">
                    soon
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
                  "flex items-center gap-3.5 rounded-2xl px-4 py-3 text-[15px] font-medium transition",
                  active
                    ? "bg-white text-clay-600 shadow-[0_1px_2px_rgba(47,36,28,0.04),0_8px_20px_-12px_rgba(47,36,28,0.25)]"
                    : "text-ink hover:bg-clay-100/60 hover:text-clay-600",
                )}
              >
                <Icon size={19} className={active ? "text-clay-500" : "text-ink-soft"} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <CitySketch />
      </aside>
    </>
  );
}

/** Window grid: `cols` x `rows` rectangles starting at (x, y). */
function windows(x: number, y: number, cols: number, rows: number, w: number, h: number, gapX: number, gapY: number) {
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      out.push(<rect key={`${x}-${y}-${r}-${c}`} x={x + c * (w + gapX)} y={y + r * (h + gapY)} width={w} height={h} rx="1.5" />);
  return out;
}

/** Soft peach city scene (hills, buildings, a tree) along the bottom of the sidebar. */
function CitySketch() {
  return (
    <svg
      viewBox="0 0 288 300"
      overflow="visible"
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-12 w-full"
    >
      {/* Hills */}
      <path d="M0 120 C40 70 100 70 150 115 C190 80 250 70 288 100 V300 H0Z" fill="#f8dfcf" opacity="0.55" />
      <path d="M0 175 C60 140 120 150 170 185 C220 160 260 155 288 170 V300 H0Z" fill="#f6d6c2" opacity="0.45" />

      <g stroke="#efc0a2" strokeWidth="1.5" strokeLinejoin="round" fill="#fbe8dc">
        {/* Left block */}
        <path d="M6 300 V158 L14 150 H80 V300Z" />
        <path d="M6 158 H80" fill="none" />
        <g fill="#fdf3ec">{windows(18, 170, 2, 4, 14, 16, 18, 14)}</g>

        {/* Tall centre tower */}
        <path d="M98 300 V102 H110 V88 H170 V102 H184 V300Z" />
        <path d="M98 112 H184" fill="none" />
        <g fill="#fdf3ec">{windows(112, 124, 3, 6, 12, 18, 14, 12)}</g>
        <path d="M130 300 V274 H152 V300" fill="#fdf3ec" />

        {/* Low right block */}
        <path d="M184 300 V208 H226 V300Z" />
        <g fill="#fdf3ec">{windows(192, 220, 2, 3, 10, 12, 8, 12)}</g>

        {/* Dome building */}
        <path d="M222 300 V196 H266 V300Z" />
        <path d="M228 196 V186 H260 V196" />
        <path d="M232 186 A12 12 0 0 1 256 186Z" />
        <path d="M244 174 V168" fill="none" />
        <g fill="#fdf3ec">{windows(230, 206, 3, 4, 7, 12, 5, 9)}</g>

        {/* Tree */}
        <path d="M72 300 V256 M72 268 L62 258 M72 264 L82 254" fill="none" strokeWidth="2.5" />
        <path d="M72 206 C94 206 104 222 100 238 C108 250 98 266 82 264 C76 270 64 270 60 264 C44 266 36 250 44 238 C40 222 52 206 72 206Z" fill="#f9dfcf" />

        {/* Bushes */}
        <path d="M240 300 C236 284 254 278 262 288 C270 278 288 284 288 296 V300Z" fill="#f9dfcf" />
        <path d="M0 300 C0 288 14 282 24 292 C30 286 40 290 40 300Z" fill="#f9dfcf" />
      </g>
      <path d="M0 299 H288" stroke="#efc0a2" strokeWidth="1.5" />
      {/* Ground continues below the scene down to the sidebar's bottom edge */}
      <rect x="0" y="300" width="288" height="80" fill="#f6d6c2" opacity="0.45" />

    </svg>
  );
}
