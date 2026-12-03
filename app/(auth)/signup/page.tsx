import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Sign up",
};

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ email?: string | string[] }> }) {
  // Invite links prefill the email (/signup?email=...), which must match the invite.
  const { email } = await searchParams;
  return <SignupForm initialEmail={typeof email === "string" ? email.slice(0, 254) : ""} />;
}
