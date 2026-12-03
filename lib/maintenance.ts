/** Maintenance / repairs: shared labels and types. */

export type MaintenanceStatus = "open" | "in_progress" | "resolved" | "cancelled";
export type MaintenancePriority = "low" | "normal" | "urgent";
export type MaintenanceCategory =
  | "plumbing"
  | "electrical"
  | "doors_windows"
  | "roof_walls"
  | "appliances"
  | "pests"
  | "security"
  | "cleaning"
  | "other";
export type ApprovalStatus = "pending" | "approved" | "declined";
export type MaintenanceActor = "manager" | "caretaker" | "landlord" | "tenant";

type Tone = "sand" | "clay" | "leaf" | "honey";

export const CATEGORIES: { value: MaintenanceCategory; label: string; emoji: string }[] = [
  { value: "plumbing", label: "Water & plumbing", emoji: "🚰" },
  { value: "electrical", label: "Electricity & lights", emoji: "💡" },
  { value: "doors_windows", label: "Doors, windows & locks", emoji: "🚪" },
  { value: "roof_walls", label: "Roof, walls & floor", emoji: "🧱" },
  { value: "appliances", label: "Fittings & appliances", emoji: "🔌" },
  { value: "pests", label: "Pests", emoji: "🪳" },
  { value: "security", label: "Security", emoji: "🔒" },
  { value: "cleaning", label: "Cleaning & garbage", emoji: "🧹" },
  { value: "other", label: "Something else", emoji: "🛠️" },
];

export function categoryInfo(value: MaintenanceCategory) {
  return CATEGORIES.find((c) => c.value === value) ?? CATEGORIES.at(-1)!;
}

export const PRIORITIES: { value: MaintenancePriority; label: string; hint: string }[] = [
  { value: "urgent", label: "Urgent", hint: "Flooding, no water or power, broken lock" },
  { value: "normal", label: "Normal", hint: "Needs fixing this week" },
  { value: "low", label: "Can wait", hint: "Small things" },
];

export const PRIORITY_TONE: Record<MaintenancePriority, Tone> = { urgent: "clay", normal: "sand", low: "sand" };

export const STATUS: Record<MaintenanceStatus, { label: string; tone: Tone }> = {
  open: { label: "Reported", tone: "honey" },
  in_progress: { label: "Being fixed", tone: "clay" },
  resolved: { label: "Fixed", tone: "leaf" },
  cancelled: { label: "Cancelled", tone: "sand" },
};

export const APPROVAL: Record<ApprovalStatus, { label: string; tone: Tone }> = {
  pending: { label: "Awaiting landlord", tone: "honey" },
  approved: { label: "Landlord approved", tone: "leaf" },
  declined: { label: "Landlord declined", tone: "clay" },
};

export const ACTOR_LABEL: Record<MaintenanceActor, string> = {
  manager: "Manager",
  caretaker: "Caretaker",
  landlord: "Landlord",
  tenant: "Tenant",
};

export function isCategory(v: string): v is MaintenanceCategory {
  return CATEGORIES.some((c) => c.value === v);
}
export function isPriority(v: string): v is MaintenancePriority {
  return PRIORITIES.some((p) => p.value === v);
}
export function isStatus(v: string): v is MaintenanceStatus {
  return v in STATUS;
}

/** "just now", "3 hours ago", "2 days ago", then a date. */
export function timeAgo(iso: string, now = Date.now()) {
  const mins = Math.round((now - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  return new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", timeZone: "Africa/Nairobi" }).format(new Date(iso));
}
