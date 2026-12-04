"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/portal/actions";
import { buttonClass, Field, inputClass } from "./ui";
import { SubmitButton } from "./SubmitButton";

export function ProfileForm({ profile }: { profile: { fullName: string; phone: string | null; email: string } }) {
  const [state, action] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="flex max-w-xl flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="full_name">
          <input id="full_name" name="full_name" defaultValue={profile.fullName} autoComplete="name" className={inputClass} />
        </Field>
        <Field label="Phone" htmlFor="phone">
          <input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={profile.phone ?? ""}
            autoComplete="tel"
            placeholder="07XX XXX XXX"
            className={inputClass}
          />
        </Field>
      </div>
      <Field label="Email" htmlFor="email">
        <input id="email" value={profile.email} disabled className={`${inputClass} cursor-not-allowed opacity-70`} />
      </Field>
      {state?.error && <p className="rounded-2xl bg-clay-50 px-4 py-2 text-sm text-clay-700">{state.error}</p>}
      {state?.saved && <p className="rounded-2xl bg-leaf-50 px-4 py-2 text-sm text-leaf-600">Saved.</p>}
      <SubmitButton className={`${buttonClass.primary} self-start`} pendingLabel="Saving…">
        Save changes
      </SubmitButton>
    </form>
  );
}
