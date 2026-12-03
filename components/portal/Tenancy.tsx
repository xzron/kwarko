"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  LuCheck,
  LuChevronRight,
  LuCircleCheck,
  LuCopy,
  LuIdCard,
  LuLink,
  LuMail,
  LuPhone,
  LuSend,
  LuUserMinus,
  LuUserPlus,
  LuX,
} from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import {
  addTenant,
  cancelInvitation,
  endLease,
  inviteMember,
  inviteTenantToPortal,
  removeMember,
  type ActionState,
} from "@/app/portal/manager/properties/actions";
import { balanceText } from "@/lib/billing";
import { formatKenyanPhone } from "@/lib/phone";
import { RecordPaymentToggle } from "./Payments";
import { Badge, buttonClass, cx, Field, inputClass } from "./ui";

export type Person = { name: string; email: string; phone: string | null };
export type TenantRecord = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  idNumber: string | null;
  hasPortal: boolean;
  /** Pending portal invite, if any. */
  portalInvite: { id: string; email: string } | null;
};
export type ActiveLease = {
  id: string;
  start_date: string;
  monthly_rent: number;
  /** Invoiced − confirmed payments: positive = owed. */
  balance: number;
  tenant: TenantRecord;
};
export type PendingInvite = {
  id: string;
  email: string;
  full_name: string | null;
  role: "manager" | "landlord" | "caretaker" | "tenant";
};
export type Member = { id: string; role: "manager" | "landlord" | "caretaker" | "tenant"; person: Person };

const kes = new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", year: "numeric" });
const ROLE_LABEL = { manager: "Manager", landlord: "Landlord", caretaker: "Caretaker", tenant: "Tenant" } as const;
const ROLE_TONE = { manager: "clay", landlord: "honey", caretaker: "leaf", tenant: "sand" } as const;

function Message({ state }: { state: ActionState }) {
  if (state?.error) return <p className="rounded-2xl bg-clay-50 px-4 py-2 text-sm text-clay-700">{state.error}</p>;
  if (state?.ok) return <p className="rounded-2xl bg-leaf-50 px-4 py-2 text-sm text-leaf-600">{state.ok}</p>;
  return null;
}

function todayInNairobi() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
}

/* ------------------------------------------------------------------ invite link */

/** Copy / WhatsApp buttons for the signup link an invited person should use. */
export function InviteShare({ email, compact }: { email: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const link = () => `${window.location.origin}/signup?email=${encodeURIComponent(email)}`;
  const message = () =>
    `Hi! You've been added on Kwarko. Create your account with this email (${email}) to get access: ${link()}`;

  async function copy() {
    await navigator.clipboard.writeText(link());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className={cx("flex flex-wrap items-center gap-2", !compact && "rounded-2xl bg-sand-100 p-3")}>
      {!compact && (
        <span className="mr-auto flex items-center gap-1.5 text-sm text-ink-soft">
          <LuLink size={15} /> Share the signup link with them:
        </span>
      )}
      <button type="button" onClick={copy} className={cx(buttonClass.ghost, "bg-white px-3 py-1.5 text-xs")}>
        {copied ? <LuCheck size={14} /> : <LuCopy size={14} />}
        {copied ? "Copied" : "Copy link"}
      </button>
      <button
        type="button"
        onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(message())}`, "_blank", "noopener")}
        className={cx(buttonClass.ghost, "bg-white px-3 py-1.5 text-xs text-leaf-600")}
      >
        <FaWhatsapp size={14} /> WhatsApp
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ unit tenancy */

function PropertyFields({ propertyId }: { propertyId: string }) {
  return <input type="hidden" name="property_id" value={propertyId} />;
}

const small = inputClass.replace("px-4 py-2.5", "px-3 py-2");

/** Move-in: tenant details + lease terms. Portal access is optional. */
export function AddTenantForm({ propertyId, unitId, defaultRent, onCancel }: {
  propertyId: string;
  unitId: string;
  defaultRent: number | null;
  onCancel: () => void;
}) {
  const [state, action, pending] = useActionState(addTenant, undefined);
  const [portal, setPortal] = useState(false);

  if (state?.ok) {
    return (
      <div className="flex flex-col gap-3">
        <Message state={state} />
        {state.invitedEmail && <InviteShare email={state.invitedEmail} />}
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4 rounded-2xl border border-clay-100 bg-clay-50/40 p-4">
      <PropertyFields propertyId={propertyId} />
      <input type="hidden" name="unit_id" value={unitId} />

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-faint">Tenant</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Full name" htmlFor={`tn-${unitId}`}>
            <input id={`tn-${unitId}`} name="full_name" required className={small} placeholder="Jane Wanjiru" />
          </Field>
          <Field label="Phone" htmlFor={`tp-${unitId}`}>
            <input id={`tp-${unitId}`} name="phone" type="tel" required className={small} placeholder="0712 345 678" />
          </Field>
          <Field label="ID number (optional)" htmlFor={`ti-${unitId}`}>
            <input id={`ti-${unitId}`} name="id_number" className={small} placeholder="12345678" />
          </Field>
          <Field label={portal ? "Email" : "Email (optional)"} htmlFor={`te-${unitId}`}>
            <input
              id={`te-${unitId}`}
              name="email"
              type="email"
              required={portal}
              className={small}
              placeholder="jane@example.com"
            />
          </Field>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-faint">Lease</p>
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="Rent (KES / month)" htmlFor={`tr-${unitId}`}>
            <input
              id={`tr-${unitId}`}
              name="monthly_rent"
              inputMode="decimal"
              required
              defaultValue={defaultRent ?? ""}
              className={small}
            />
          </Field>
          <Field label="Deposit (KES)" htmlFor={`td-${unitId}`}>
            <input id={`td-${unitId}`} name="deposit" inputMode="decimal" defaultValue={defaultRent ?? ""} className={small} />
          </Field>
          <Field label="Rent due day" htmlFor={`tdd-${unitId}`}>
            <input id={`tdd-${unitId}`} name="rent_due_day" type="number" min={1} max={28} defaultValue={5} className={small} />
          </Field>
          <Field label="Move-in date" htmlFor={`ts-${unitId}`}>
            <input id={`ts-${unitId}`} name="start_date" type="date" defaultValue={todayInNairobi()} className={small} />
          </Field>
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-white/70 p-3 text-sm">
        <input
          type="checkbox"
          name="portal"
          checked={portal}
          onChange={(e) => setPortal(e.target.checked)}
          className="mt-0.5 size-4 accent-clay-500"
        />
        <span>
          <span className="font-semibold">Give them access to the tenant portal</span>
          <span className="block text-ink-faint">
            Optional. They&apos;ll sign up with their email to see their lease and, later, pay rent online.
          </span>
        </span>
      </label>

      <Message state={state} />
      <div className="flex gap-2">
        <button className={buttonClass.primary} disabled={pending}>
          <LuUserPlus size={16} />
          {pending ? "Saving…" : "Move in"}
        </button>
        <button type="button" onClick={onCancel} className={buttonClass.ghost}>
          <LuX size={16} /> Cancel
        </button>
      </div>
    </form>
  );
}

/** Portal status for a tenant: on the portal, invite pending, or an inline invite form. */
function TenantPortal({ propertyId, tenant }: { propertyId: string; tenant: TenantRecord }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(inviteTenantToPortal, undefined);
  const [cancelState, cancel, cancelling] = useActionState(cancelInvitation, undefined);

  if (tenant.hasPortal) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-leaf-600">
        <LuCircleCheck size={14} /> On tenant portal
      </span>
    );
  }

  if (state?.ok) {
    return (
      <div className="flex w-full flex-col gap-2">
        <Message state={state} />
        {state.invitedEmail && <InviteShare email={state.invitedEmail} />}
      </div>
    );
  }

  if (tenant.portalInvite) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-ink-faint">Portal invite sent to {tenant.portalInvite.email}</span>
        <InviteShare email={tenant.portalInvite.email} compact />
        <form action={cancel}>
          <PropertyFields propertyId={propertyId} />
          <input type="hidden" name="invitation_id" value={tenant.portalInvite.id} />
          <button disabled={cancelling} className="text-xs font-semibold text-ink-soft hover:text-clay-600 disabled:opacity-50">
            {cancelling ? "Cancelling…" : "Cancel invite"}
          </button>
        </form>
        {cancelState?.error && <Message state={cancelState} />}
      </div>
    );
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 text-xs font-semibold text-clay-600 hover:text-clay-700"
      >
        <LuSend size={13} /> Invite to portal
      </button>
    );
  }

  return (
    <form action={action} className="flex w-full flex-wrap items-center gap-2">
      <PropertyFields propertyId={propertyId} />
      <input type="hidden" name="tenant_id" value={tenant.id} />
      <input
        name="email"
        type="email"
        required
        defaultValue={tenant.email ?? ""}
        placeholder="Their email"
        aria-label="Tenant email for portal access"
        className={cx(small, "w-60 bg-white")}
      />
      <button className={cx(buttonClass.primary, "px-4 py-2 text-xs")} disabled={pending}>
        {pending ? "Sending…" : "Invite"}
      </button>
      <button type="button" onClick={() => setOpen(false)} className={cx(buttonClass.ghost, "px-3 py-2 text-xs")}>
        Cancel
      </button>
      {state?.error && <Message state={state} />}
    </form>
  );
}

/** The tenant section under a unit: current tenant, or a "Move in a tenant" button. */
export function UnitTenancy({ propertyId, unitId, unitRent, lease, paymentsNeedApproval }: {
  propertyId: string;
  unitId: string;
  unitRent: number | null;
  lease?: ActiveLease;
  /** Caretakers: payments they record wait for a manager. */
  paymentsNeedApproval?: boolean;
}) {
  const [adding, setAdding] = useState(false);
  const [endState, end, ending] = useActionState(endLease, undefined);

  if (lease) {
    const t = lease.tenant;
    return (
      <div className="flex flex-col gap-2 rounded-2xl bg-leaf-50/60 px-4 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-semibold text-ink">{t.name}</span>
          {t.phone && (
            <a href={`tel:${t.phone}`} className="inline-flex items-center gap-1 text-ink-soft hover:text-clay-600">
              <LuPhone size={13} /> {formatKenyanPhone(t.phone)}
            </a>
          )}
          {t.email && (
            <span className="inline-flex items-center gap-1 text-ink-soft">
              <LuMail size={13} /> {t.email}
            </span>
          )}
          {t.idNumber && (
            <span className="inline-flex items-center gap-1 text-ink-faint">
              <LuIdCard size={13} /> {t.idNumber}
            </span>
          )}
          <span className="text-ink-faint">
            since {date.format(new Date(lease.start_date))} · {kes.format(lease.monthly_rent)}
          </span>
          <form
            action={end}
            className="ml-auto"
            onSubmit={(e) => {
              if (!confirm(`Move ${t.name} out? Their lease ends today and the unit becomes vacant.`)) e.preventDefault();
            }}
          >
            <PropertyFields propertyId={propertyId} />
            <input type="hidden" name="lease_id" value={lease.id} />
            <input type="hidden" name="start_date" value={lease.start_date} />
            <button disabled={ending} className="text-xs font-semibold text-ink-soft hover:text-clay-600 disabled:opacity-50">
              {ending ? "Moving out…" : "Move out"}
            </button>
          </form>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            href={`/portal/leases/${lease.id}`}
            className={cx(
              "inline-flex items-center gap-0.5 text-xs font-semibold hover:underline",
              lease.balance > 0 ? "text-clay-700" : "text-leaf-600",
            )}
          >
            {balanceText(lease.balance)} · Statement <LuChevronRight size={13} />
          </Link>
          <TenantPortal propertyId={propertyId} tenant={t} />
        </div>
        <RecordPaymentToggle
          leaseId={lease.id}
          tenantName={t.name}
          tenantPhone={t.phone}
          suggestedAmount={lease.balance > 0 ? lease.balance : lease.monthly_rent}
          needsApproval={paymentsNeedApproval}
        />
        {endState?.error && <Message state={endState} />}
      </div>
    );
  }

  if (adding) {
    return <AddTenantForm propertyId={propertyId} unitId={unitId} defaultRent={unitRent} onCancel={() => setAdding(false)} />;
  }

  return (
    <button
      onClick={() => setAdding(true)}
      className="inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-xs font-semibold text-clay-600 hover:bg-clay-50"
    >
      <LuUserPlus size={14} /> Move in a tenant
    </button>
  );
}

/* ------------------------------------------------------------------ people panel */

function InviteMemberForm({ propertyId, canAddManagers }: { propertyId: string; canAddManagers: boolean }) {
  const [state, action, pending] = useActionState(inviteMember, undefined);
  return (
    <form action={action} className="flex flex-col gap-3">
      <PropertyFields propertyId={propertyId} />
      <div className="grid gap-3 sm:grid-cols-[2fr_2fr_1fr_auto] sm:items-end">
        <Field label="Email" htmlFor="pm-email">
          <input id="pm-email" name="email" type="email" required placeholder="name@example.com" className={inputClass} />
        </Field>
        <Field label="Name (optional)" htmlFor="pm-name">
          <input id="pm-name" name="full_name" placeholder="John Otieno" className={inputClass} />
        </Field>
        <Field label="Role" htmlFor="pm-role">
          <select id="pm-role" name="role" className={inputClass} defaultValue="caretaker">
            <option value="caretaker">Caretaker</option>
            <option value="landlord">Landlord</option>
            {canAddManagers && <option value="manager">Manager</option>}
          </select>
        </Field>
        <button className={buttonClass.primary} disabled={pending}>
          <LuUserPlus size={16} />
          {pending ? "Adding…" : "Add"}
        </button>
      </div>
      <Message state={state} />
      {state?.invitedEmail && <InviteShare email={state.invitedEmail} />}
    </form>
  );
}

function MemberRow({ member, propertyId, removable }: { member: Member; propertyId: string; removable: boolean }) {
  const [state, action, pending] = useActionState(removeMember, undefined);
  const { person } = member;
  return (
    <li className="flex flex-col gap-1 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{person.name || person.email}</div>
          <div className="flex flex-wrap gap-x-3 text-sm text-ink-faint">
            {person.name && <span>{person.email}</span>}
            {person.phone && (
              <a href={`tel:${person.phone}`} className="hover:text-clay-600">
                {person.phone}
              </a>
            )}
          </div>
        </div>
        <Badge tone={ROLE_TONE[member.role]}>{ROLE_LABEL[member.role]}</Badge>
        {removable && (
          <form
            action={action}
            onSubmit={(e) => {
              if (!confirm(`Remove ${person.name || person.email} from this property?`)) e.preventDefault();
            }}
          >
            <PropertyFields propertyId={propertyId} />
            <input type="hidden" name="membership_id" value={member.id} />
            <button
              disabled={pending}
              aria-label="Remove"
              title="Remove from property"
              className="grid size-9 place-items-center rounded-xl text-ink-soft hover:bg-clay-50 hover:text-clay-600 disabled:opacity-50"
            >
              <LuUserMinus size={16} />
            </button>
          </form>
        )}
      </div>
      {state?.error && <Message state={state} />}
    </li>
  );
}

function PendingInviteRow({ invite, propertyId }: { invite: PendingInvite; propertyId: string }) {
  const [state, action, pending] = useActionState(cancelInvitation, undefined);
  return (
    <li className="flex flex-col gap-1 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{invite.full_name || invite.email}</div>
          <div className="text-sm text-ink-faint">{invite.full_name ? `${invite.email} · ` : ""}invite pending</div>
        </div>
        <Badge tone={ROLE_TONE[invite.role]}>{ROLE_LABEL[invite.role]}</Badge>
        <InviteShare email={invite.email} compact />
        <form action={action}>
          <PropertyFields propertyId={propertyId} />
          <input type="hidden" name="invitation_id" value={invite.id} />
          <button
            disabled={pending}
            aria-label="Cancel invite"
            title="Cancel invite"
            className="grid size-9 place-items-center rounded-xl text-ink-soft hover:bg-clay-50 hover:text-clay-600 disabled:opacity-50"
          >
            <LuX size={16} />
          </button>
        </form>
      </div>
      {state?.error && <Message state={state} />}
    </li>
  );
}

/** Landlords, caretakers and managers of a property, plus pending invites and an invite form. */
export function PeoplePanel({ propertyId, members, invites, canAddManagers }: {
  propertyId: string;
  members: Member[];
  invites: PendingInvite[];
  canAddManagers: boolean;
}) {
  return (
    <div className="flex flex-col gap-5">
      <InviteMemberForm propertyId={propertyId} canAddManagers={canAddManagers} />
      {members.length + invites.length > 0 ? (
        <ul className="divide-y divide-sand-100">
          {members.map((m) => (
            <MemberRow key={m.id} member={m} propertyId={propertyId} removable={m.role !== "manager" || canAddManagers} />
          ))}
          {invites.map((i) => (
            <PendingInviteRow key={i.id} invite={i} propertyId={propertyId} />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-faint">
          No landlords or caretakers yet. Add them above so they get their own portal for this property.
        </p>
      )}
    </div>
  );
}
