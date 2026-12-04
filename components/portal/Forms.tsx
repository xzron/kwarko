"use client";

import { useActionState } from "react";
import { LuPlus } from "react-icons/lu";
import { createOrganization, createProperty } from "@/app/portal/actions";
import { buttonClass, Field, inputClass } from "./ui";
import { SubmitButton } from "./SubmitButton";

function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="rounded-2xl bg-clay-50 px-4 py-2 text-sm text-clay-700">{message}</p>;
}

export function CreateOrgForm() {
  const [state, action] = useActionState(createOrganization, undefined);
  return (
    <form action={action} className="flex max-w-md flex-col gap-4">
      <Field label="Organisation or agency name" htmlFor="org-name">
        <input id="org-name" name="name" className={inputClass} placeholder="e.g. Baraka Homes" required />
      </Field>
      <FormError message={state?.error} />
      <SubmitButton className={`${buttonClass.primary} self-start`} pendingLabel="Creating…">
        Create organisation
      </SubmitButton>
    </form>
  );
}

export function CreatePropertyForm({ orgs }: { orgs: { id: string; name: string }[] }) {
  const [state, action] = useActionState(createProperty, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {orgs.length > 1 ? (
          <Field label="Organisation" htmlFor="prop-org">
            <select id="prop-org" name="org_id" className={inputClass}>
              {orgs.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <input type="hidden" name="org_id" value={orgs[0]?.id} />
        )}
        <Field label="Property name" htmlFor="prop-name">
          <input id="prop-name" name="name" className={inputClass} placeholder="Sunrise Apartments" required />
        </Field>
        <Field label="Town / city" htmlFor="prop-city">
          <input id="prop-city" name="city" className={inputClass} placeholder="Nairobi" />
        </Field>
        <Field label="Street / area" htmlFor="prop-address">
          <input id="prop-address" name="address" className={inputClass} placeholder="Ngong Road" />
        </Field>
      </div>
      <FormError message={state?.error} />
      <SubmitButton className={`${buttonClass.primary} self-start`} icon={<LuPlus size={16} />} pendingLabel="Adding…">
        Add property
      </SubmitButton>
    </form>
  );
}
