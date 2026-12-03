import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type MemberRole = "admin" | "manager" | "landlord" | "caretaker" | "tenant";

/** The four portals. Admins and managers share the manager portal. */
export type Portal = "manager" | "landlord" | "caretaker" | "tenant";

export const PORTALS: Record<Portal, { label: string; roles: MemberRole[] }> = {
  manager: { label: "Management", roles: ["admin", "manager"] },
  landlord: { label: "Landlord", roles: ["landlord"] },
  caretaker: { label: "Caretaker", roles: ["caretaker"] },
  tenant: { label: "Tenant", roles: ["tenant"] },
};

export type Membership = {
  id: string;
  org_id: string;
  role: MemberRole;
  property_id: string | null;
  organizations: { name: string } | null;
};

/** The signed-in user, or a redirect to /login. Cached per request. */
export const requireUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return user;
});

/** The signed-in user's own memberships. Cached per request. */
export const getMemberships = cache(async (): Promise<Membership[]> => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("memberships")
    .select("id, org_id, role, property_id, organizations(name)")
    .eq("user_id", user.id);
  if (error) throw error;
  return (data ?? []) as unknown as Membership[];
});

/** The signed-in user's profile (name for greetings etc.). Cached per request. */
export const getProfile = cache(async () => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle();
  return { email: user.email ?? "", fullName: (data?.full_name as string | null) ?? "", phone: data?.phone ?? null };
});

/** First name for friendly greetings, falling back to the email's local part. */
export function firstName(profile: { fullName: string; email: string }) {
  return profile.fullName.trim().split(/\s+/)[0] || profile.email.split("@")[0];
}

export function portalsFor(memberships: Membership[]): Portal[] {
  return (Object.keys(PORTALS) as Portal[]).filter((p) =>
    memberships.some((m) => PORTALS[p].roles.includes(m.role)),
  );
}

/**
 * Guard for a portal page: returns the memberships that grant access to it,
 * or sends the user back to /portal. UI gating only — the database enforces
 * the real access rules through row-level security.
 */
export async function requirePortal(portal: Portal) {
  const memberships = await getMemberships();
  const granting = memberships.filter((m) => PORTALS[portal].roles.includes(m.role));
  if (granting.length === 0) redirect("/portal");
  return granting;
}
