import type { Portal } from "@/lib/auth";

export type NavIcon =
  | "home"
  | "building"
  | "users"
  | "wallet"
  | "tool"
  | "file"
  | "team"
  | "clipboard";

export type NavItem = {
  label: string;
  icon: NavIcon;
  /** Omit for sections that aren't built yet: they render as "Soon". */
  href?: string;
};

/** Sidebar sections per portal. Add an href when a section ships. */
export const PORTAL_NAV: Record<Portal, NavItem[]> = {
  manager: [
    { label: "Overview", icon: "home", href: "/portal/manager" },
    { label: "Properties", icon: "building", href: "/portal/manager/properties" },
    { label: "Tenants", icon: "users", href: "/portal/manager/tenants" },
    { label: "Rent & payments", icon: "wallet", href: "/portal/manager/payments" },
    { label: "Maintenance", icon: "tool", href: "/portal/manager/maintenance" },
    { label: "Team", icon: "team" },
  ],
  landlord: [
    { label: "Overview", icon: "home", href: "/portal/landlord" },
    { label: "Statements", icon: "file" },
    { label: "Maintenance approvals", icon: "tool", href: "/portal/landlord/approvals" },
  ],
  caretaker: [
    { label: "Overview", icon: "home", href: "/portal/caretaker" },
    { label: "Maintenance jobs", icon: "tool", href: "/portal/caretaker/maintenance" },
    { label: "Inspections", icon: "clipboard" },
  ],
  tenant: [
    { label: "My home", icon: "home", href: "/portal/tenant" },
    { label: "Pay rent", icon: "wallet", href: "/portal/tenant/pay" },
    { label: "Repairs", icon: "tool", href: "/portal/tenant/repairs" },
  ],
};
