"use client";

import { useActionState, useRef, useState } from "react";
import { LuCheck, LuPlay, LuPlus, LuRotateCcw, LuSend, LuX } from "react-icons/lu";
import { askApproval, comment, createRequest, decideApproval, setStatus } from "@/app/portal/maintenance/actions";
import type { ActionState } from "@/app/portal/manager/properties/actions";
import {
  CATEGORIES,
  PRIORITIES,
  type MaintenanceActor,
  type MaintenanceCategory,
  type MaintenanceStatus,
} from "@/lib/maintenance";
import { buttonClass, cx, Field, inputClass } from "./ui";

function Message({ state }: { state: ActionState }) {
  if (state?.error) return <p className="rounded-2xl bg-clay-50 px-4 py-2 text-sm text-clay-700">{state.error}</p>;
  if (state?.ok) return <p className="rounded-2xl bg-leaf-50 px-4 py-2 text-sm text-leaf-600">{state.ok}</p>;
  return null;
}

/* ------------------------------------------------------------------ report */

export type PlaceOption = { value: string; label: string; group: string };

/** Report a problem. `places` are units (value = unit id) and common areas (value = "property:<id>"). */
export function NewRequestForm({ places, forTenant }: { places: PlaceOption[]; forTenant?: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(createRequest, undefined);
  const [category, setCategory] = useState<MaintenanceCategory | "">("");

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className={buttonClass.primary} disabled={places.length === 0}>
        <LuPlus size={16} /> {forTenant ? "Report a problem" : "Log a repair"}
      </button>
    );
  }

  const groups = [...new Set(places.map((p) => p.group))];

  return (
    <form action={action} className="flex w-full flex-col gap-5 rounded-3xl border border-sand-200 bg-white p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{forTenant ? "What needs fixing?" : "Log a repair"}</h2>
        <button type="button" onClick={() => setOpen(false)} className={buttonClass.ghost} aria-label="Close">
          <LuX size={16} />
        </button>
      </div>

      {places.length === 1 ? (
        <input type="hidden" name="where" value={places[0].value} />
      ) : (
        <Field label="Where" htmlFor="mr-where">
          <select id="mr-where" name="where" required defaultValue="" className={inputClass}>
            <option value="" disabled>
              Choose a unit…
            </option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {places
                  .filter((p) => p.group === g)
                  .map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </Field>
      )}

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink-soft">What kind of problem?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CATEGORIES.map((c) => (
            <label
              key={c.value}
              className={cx(
                "flex cursor-pointer items-center gap-2 rounded-2xl border px-3 py-2.5 text-sm transition",
                category === c.value
                  ? "border-clay-500 bg-clay-50 font-semibold text-clay-700"
                  : "border-sand-200 bg-sand-50 hover:border-sand-300",
              )}
            >
              <input
                type="radio"
                name="category"
                value={c.value}
                required
                checked={category === c.value}
                onChange={() => setCategory(c.value)}
                className="sr-only"
              />
              <span aria-hidden>{c.emoji}</span> {c.label}
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="In a few words" htmlFor="mr-title">
        <input
          id="mr-title"
          name="title"
          required
          minLength={3}
          maxLength={120}
          placeholder="e.g. Kitchen sink is leaking"
          className={inputClass}
        />
      </Field>
      <Field label="More details (optional)" htmlFor="mr-details">
        <textarea
          id="mr-details"
          name="details"
          rows={3}
          placeholder="When did it start? Where exactly? When is a good time to come in?"
          className={inputClass}
        />
      </Field>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink-soft">How urgent?</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {PRIORITIES.map((p) => (
            <label
              key={p.value}
              className="flex cursor-pointer items-start gap-2 rounded-2xl border border-sand-200 bg-sand-50 px-3 py-2.5 text-sm has-checked:border-clay-500 has-checked:bg-clay-50"
            >
              <input
                type="radio"
                name="priority"
                value={p.value}
                defaultChecked={p.value === "normal"}
                className="mt-1 accent-clay-500"
              />
              <span>
                <span className="font-semibold">{p.label}</span>
                <span className="block text-xs text-ink-faint">{p.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Message state={state} />
      <button className={cx(buttonClass.primary, "self-start")} disabled={pending}>
        <LuSend size={16} /> {pending ? "Sending…" : forTenant ? "Send to caretaker" : "Save"}
      </button>
    </form>
  );
}

/* ------------------------------------------------------------------ status */

type Step = { to: MaintenanceStatus; label: string; icon: React.ReactNode; primary?: boolean };

const NEXT_STEPS: Record<MaintenanceStatus, Step[]> = {
  open: [
    { to: "in_progress", label: "Start work", icon: <LuPlay size={15} />, primary: true },
    { to: "resolved", label: "Mark fixed", icon: <LuCheck size={15} /> },
    { to: "cancelled", label: "Cancel", icon: <LuX size={15} /> },
  ],
  in_progress: [
    { to: "resolved", label: "Mark fixed", icon: <LuCheck size={15} />, primary: true },
    { to: "open", label: "Back to reported", icon: <LuRotateCcw size={15} /> },
  ],
  resolved: [{ to: "open", label: "Reopen", icon: <LuRotateCcw size={15} /> }],
  cancelled: [{ to: "open", label: "Reopen", icon: <LuRotateCcw size={15} /> }],
};

const TENANT_STEPS: Partial<Record<MaintenanceStatus, Step[]>> = {
  open: [{ to: "cancelled", label: "Cancel request", icon: <LuX size={15} /> }],
  resolved: [{ to: "open", label: "Still not fixed? Reopen", icon: <LuRotateCcw size={15} /> }],
};

export function StatusActions({ requestId, status, actor }: {
  requestId: string;
  status: MaintenanceStatus;
  actor: MaintenanceActor;
}) {
  const [state, action, pending] = useActionState(setStatus, undefined);
  const steps = actor === "tenant" ? (TENANT_STEPS[status] ?? []) : actor === "landlord" ? [] : NEXT_STEPS[status];
  if (steps.length === 0) return null;

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="request_id" value={requestId} />
      {actor !== "tenant" && (
        <input name="note" placeholder="Note (optional), e.g. plumber coming Tuesday" className={inputClass} />
      )}
      <div className="flex flex-wrap gap-2">
        {steps.map((s) => (
          <button
            key={s.to}
            name="status"
            value={s.to}
            disabled={pending}
            className={s.primary ? buttonClass.primary : cx(buttonClass.ghost, "bg-sand-100")}
          >
            {s.icon} {s.label}
          </button>
        ))}
      </div>
      {state?.error && <Message state={state} />}
    </form>
  );
}

/* ------------------------------------------------------------------ approval */

export function AskApprovalForm({ requestId, again }: { requestId: string; again?: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(askApproval, undefined);

  if (state?.ok) return <Message state={state} />;
  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className={cx(buttonClass.ghost, "self-start bg-sand-100")}>
        {again ? "Ask the landlord again" : "Needs money? Ask the landlord to approve"}
      </button>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-3 rounded-2xl bg-sand-100 p-4">
      <input type="hidden" name="request_id" value={requestId} />
      <div className="grid gap-3 sm:grid-cols-[1fr_2fr]">
        <Field label="Estimated cost (KES)" htmlFor="ap-cost">
          <input id="ap-cost" name="cost" inputMode="decimal" required className={cx(inputClass, "bg-white")} />
        </Field>
        <Field label="What it covers (optional)" htmlFor="ap-note">
          <input id="ap-note" name="note" placeholder="New tap + plumber labour" className={cx(inputClass, "bg-white")} />
        </Field>
      </div>
      <Message state={state} />
      <div className="flex gap-2">
        <button className={buttonClass.primary} disabled={pending}>
          {pending ? "Sending…" : "Send for approval"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={buttonClass.ghost}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function ApprovalDecision({ requestId }: { requestId: string }) {
  const [state, action, pending] = useActionState(decideApproval, undefined);
  if (state?.ok) return <Message state={state} />;
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="request_id" value={requestId} />
      <input name="note" placeholder="Note for the manager (optional)" className={cx(inputClass, "bg-white")} />
      <div className="flex gap-2">
        <button name="decision" value="approve" disabled={pending} className={cx(buttonClass.primary, "bg-leaf-600 hover:bg-leaf-600/90")}>
          <LuCheck size={16} /> Approve
        </button>
        <button name="decision" value="decline" disabled={pending} className={cx(buttonClass.ghost, "bg-white")}>
          <LuX size={16} /> Decline
        </button>
      </div>
      {state?.error && <Message state={state} />}
    </form>
  );
}

/* ------------------------------------------------------------------ comments */

export function CommentForm({ requestId }: { requestId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await comment(prev, fd);
    if (result?.ok) formRef.current?.reset();
    return result;
  }, undefined);

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-2">
      <input type="hidden" name="request_id" value={requestId} />
      <div className="flex gap-2">
        <input name="body" required placeholder="Write a message…" aria-label="Message" className={inputClass} />
        <button className={cx(buttonClass.primary, "px-4")} disabled={pending} aria-label="Send">
          <LuSend size={16} />
        </button>
      </div>
      {state?.error && <Message state={state} />}
    </form>
  );
}
