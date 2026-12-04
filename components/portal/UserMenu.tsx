"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { LuChevronDown, LuLogOut, LuSettings } from "react-icons/lu";
import { signOut } from "@/app/portal/actions";
import { cx, Spinner } from "./ui";

/** Avatar button in the portal header with a dropdown: account info, settings, sign out. */
export function UserMenu({ user }: { user: { name: string; email: string } }) {
  const [open, setOpen] = useState(false);
  const [signingOut, startSignOut] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  const initials = (user.name || user.email)
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]!.toUpperCase())
    .join("");

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function handleSignOut() {
    startSignOut(async () => {
      await signOut();
      // Full page load: the public/auth pages use a different stylesheet stack.
      window.location.assign("/login");
    });
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cx(
          "flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 transition hover:bg-sand-100",
          open && "bg-sand-100",
        )}
      >
        <span className="grid size-9 place-items-center rounded-full bg-clay-100 text-sm font-bold text-clay-700">
          {initials}
        </span>
        <span className="hidden max-w-40 truncate text-sm font-semibold sm:block">{user.name || "Account"}</span>
        <LuChevronDown size={16} className={cx("text-ink-faint transition", open && "rotate-180")} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-3xl border border-sand-200 bg-white p-2 shadow-xl shadow-ink/5"
        >
          <div className="px-3 py-2.5">
            <div className="truncate font-semibold">{user.name || "Account"}</div>
            <div className="truncate text-sm text-ink-faint">{user.email}</div>
          </div>
          <div className="my-1 h-px bg-sand-200" />
          <Link
            href="/portal/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-sand-100 hover:text-ink"
          >
            <LuSettings size={17} />
            Settings
          </Link>
          <button
            role="menuitem"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-clay-50 hover:text-clay-600 disabled:opacity-50"
          >
            {signingOut ? <Spinner size={17} /> : <LuLogOut size={17} />}
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}
