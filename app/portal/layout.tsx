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
    <div className="relative isolate min-h-screen bg-sand-50 font-sans text-ink">
      {/* Soft warm glow behind the content */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-64 right-[-14rem] size-[44rem] rounded-full bg-[#f6d9c6]/60" />
        <div className="absolute -bottom-[30rem] right-[-6rem] size-[60rem] rounded-full bg-[#f8e3d5]/55" />
        <div className="absolute -bottom-40 left-40 size-[34rem] rounded-full bg-[radial-gradient(circle,rgba(217,119,63,0.12),transparent_65%)]" />
      </div>
      <Sidebar
        portals={portals.map((id) => ({ id, label: PORTALS[id].label }))}
        user={{ name: profile.fullName, email: profile.email }}
      />
      <main className="px-4 py-6 sm:px-8 sm:py-8 lg:ml-72 lg:px-12">
        <div className="mx-auto max-w-[1320px]">{children}</div>
      </main>
    </div>
  );
}
