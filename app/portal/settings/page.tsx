import type { Metadata } from "next";
import { getProfile } from "@/lib/auth";
import { ProfileForm } from "@/components/portal/ProfileForm";
import { Card, PageHeader } from "@/components/portal/ui";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const profile = await getProfile();
  return (
    <>
      <PageHeader title="Settings" subtitle="Your account details." />
      <Card>
        <h2 className="mb-4 text-lg font-semibold">Profile</h2>
        <ProfileForm profile={profile} />
      </Card>
    </>
  );
}
