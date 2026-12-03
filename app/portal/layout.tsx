import type { Metadata } from "next";
import "@/styles/portal.css";
import { getMemberships, getProfile, portalsFor, PORTALS } from "@/lib/auth";
import { Sidebar } from "@/components/portal/Sidebar";

export const metadata: Metadata = {
  title: { default: "Portal", template: "%s | Kwarko Portal" },
  robots: { index: false },
};

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const [profile, memberships] = await Promise.all([getProfile(), getMemberships()]);
  const portals = portalsFor(memberships);

  return (
    <div className="min-h-screen bg-sand-50 font-sans text-ink">
      <Sidebar
        portals={portals.map((id) => ({ id, label: PORTALS[id].label }))}
        user={{ name: profile.fullName, email: profile.email }}
      />
      <main className="px-4 py-6 sm:px-8 sm:py-10 lg:ml-72 lg:pr-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
