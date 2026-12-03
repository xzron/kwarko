import Link from "next/link";
import { redirect } from "next/navigation";
import { LuArrowRight, LuHouse } from "react-icons/lu";
import { firstName, getMemberships, getProfile, portalsFor, PORTALS } from "@/lib/auth";
import { CreateOrgForm } from "@/components/portal/Forms";
import { Card, PageHeader } from "@/components/portal/ui";

export default async function PortalHome() {
  const [profile, memberships] = await Promise.all([getProfile(), getMemberships()]);
  const portals = portalsFor(memberships);

  if (portals.length === 1) redirect(`/portal/${portals[0]}`);

  if (portals.length === 0) {
    return (
      <>
        <PageHeader title={`Karibu, ${firstName(profile)} 👋`} subtitle="Let's get your account set up." />
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <span className="mb-4 grid size-11 place-items-center rounded-2xl bg-clay-50 text-clay-500">
              <LuHouse size={20} />
            </span>
            <h2 className="text-lg font-semibold">Manage or own property?</h2>
            <p className="mb-5 mt-1 text-sm text-ink-soft">
              Create an organisation for your agency or your own properties. You&apos;ll be its admin and can invite
              landlords, caretakers and tenants.
            </p>
            <CreateOrgForm />
          </Card>
          <Card className="bg-sand-100">
            <h2 className="text-lg font-semibold">Renting or working on a property?</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Ask your property manager to add <span className="font-semibold text-ink">{profile.email}</span>. Your
              home, payments and requests will show up here as soon as they do.
            </p>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title={`Habari, ${firstName(profile)} 👋`} subtitle="Where would you like to go?" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {portals.map((p) => (
          <Link key={p} href={`/portal/${p}`} className="group">
            <Card className="flex items-center justify-between transition group-hover:border-clay-100 group-hover:shadow-md">
              <span className="font-semibold">{PORTALS[p].label}</span>
              <LuArrowRight className="text-ink-faint transition group-hover:translate-x-0.5 group-hover:text-clay-500" />
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
