"use client";

import { useActionState, useState } from "react";
import { LuPencil, LuPlus, LuTrash2, LuX } from "react-icons/lu";
import {
  createUnits,
  deleteUnit,
  updateProperty,
  updateUnit,
  type ActionState,
} from "@/app/portal/manager/properties/actions";
import { UNIT_TYPES, unitTypeLabel, type UnitType } from "@/lib/units";
import { Badge, buttonClass, cx, Field, inputClass } from "./ui";
import { UnitTenancy, type ActiveLease } from "./Tenancy";

export type UnitStatus = "vacant" | "occupied" | "maintenance";
export type Unit = {
  id: string;
  label: string;
  unit_type: UnitType;
  monthly_rent: number | null;
  status: UnitStatus;
};

const STATUS_TONE = { vacant: "honey", occupied: "leaf", maintenance: "clay" } as const;
const STATUS_LABEL: Record<UnitStatus, string> = { vacant: "Vacant", occupied: "Occupied", maintenance: "Repairs" };
const kes = new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 });

function Message({ state }: { state: ActionState }) {
  if (state?.error) return <p className="rounded-2xl bg-clay-50 px-4 py-2 text-sm text-clay-700">{state.error}</p>;
  if (state?.ok) return <p className="rounded-2xl bg-leaf-50 px-4 py-2 text-sm text-leaf-600">{state.ok}</p>;
  return null;
}

const smallInput = inputClass.replace("px-4 py-2.5", "px-3 py-2");

function UnitTypeSelect({ id, defaultValue, className }: { id: string; defaultValue?: UnitType; className: string }) {
  return (
    <select id={id} name="unit_type" required defaultValue={defaultValue ?? ""} className={className}>
      {!defaultValue && (
        <option value="" disabled>
          Choose…
        </option>
      )}
      {UNIT_TYPES.map((t) => (
        <option key={t.value} value={t.value}>
          {t.label}
        </option>
      ))}
    </select>
  );
}

/* ------------------------------------------------------------------ */

export function PropertyDetailsForm({ property }: {
  property: { id: string; name: string; city: string | null; address: string | null; account_code: string | null };
}) {
  const [state, action, pending] = useActionState(updateProperty, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="property_id" value={property.id} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Property name" htmlFor="p-name">
          <input id="p-name" name="name" defaultValue={property.name} required className={inputClass} />
        </Field>
        <Field label="Town / city" htmlFor="p-city">
          <input id="p-city" name="city" defaultValue={property.city ?? ""} className={inputClass} />
        </Field>
        <Field label="Street / area" htmlFor="p-address">
          <input id="p-address" name="address" defaultValue={property.address ?? ""} className={inputClass} />
        </Field>
      </div>
      <Field label="Paybill account prefix (optional)" htmlFor="p-code">
        <input
          id="p-code"
          name="account_code"
          defaultValue={property.account_code ?? ""}
          maxLength={6}
          placeholder="e.g. SUN"
          className={cx(inputClass, "uppercase sm:max-w-xs")}
        />
      </Field>
      <p className="-mt-2 text-xs text-ink-faint">
        Tenants paying by paybill use their unit as the account number: with a prefix, unit A12 becomes{" "}
        <span className="font-semibold text-ink-soft">SUN-A12</span>. Handy when one paybill serves several properties.
      </p>
      <Message state={state} />
      <button className={`${buttonClass.primary} self-start`} disabled={pending}>
        {pending ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}

/* ------------------------------------------------------------------ */

export function AddUnitsForm({ propertyId }: { propertyId: string }) {
  const [state, action, pending] = useActionState(createUnits, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="property_id" value={propertyId} />
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
        <Field label="Unit label or range" htmlFor="u-label">
          <input id="u-label" name="label" required placeholder="A4  or  A1-A12" className={inputClass} />
        </Field>
        <Field label="Unit type" htmlFor="u-type">
          <UnitTypeSelect id="u-type" className={inputClass} />
        </Field>
        <Field label="Rent (KES / month)" htmlFor="u-rent">
          <input id="u-rent" name="monthly_rent" inputMode="decimal" placeholder="15,000" className={inputClass} />
        </Field>
        <button className={buttonClass.primary} disabled={pending}>
          <LuPlus size={16} />
          {pending ? "Adding…" : "Add"}
        </button>
      </div>
      <p className="text-xs text-ink-faint">
        Tip: type a range like <span className="font-semibold text-ink-soft">A1-A12</span> or{" "}
        <span className="font-semibold text-ink-soft">1-20</span> to add many units of the same type and rent.
      </p>
      <Message state={state} />
    </form>
  );
}

/* ------------------------------------------------------------------ */

export function UnitRow({ unit, propertyId, lease, canEditUnits }: {
  unit: Unit;
  propertyId: string;
  lease?: ActiveLease;
  /** Managers edit and delete units; caretakers only handle tenants. */
  canEditUnits: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [saveState, save, saving] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await updateUnit(prev, fd);
    if (result?.ok) setEditing(false);
    return result;
  }, undefined);
  const [deleteState, remove, deleting] = useActionState(deleteUnit, undefined);

  if (editing) {
    return (
      <li className="rounded-2xl border border-clay-100 bg-clay-50/40 p-4">
        <form action={save} className="flex flex-col gap-3">
          <input type="hidden" name="unit_id" value={unit.id} />
          <input type="hidden" name="property_id" value={propertyId} />
          <div className="grid gap-3 sm:grid-cols-4">
            <Field label="Label" htmlFor={`l-${unit.id}`}>
              <input id={`l-${unit.id}`} name="label" defaultValue={unit.label} required className={smallInput} />
            </Field>
            <Field label="Unit type" htmlFor={`t-${unit.id}`}>
              <UnitTypeSelect id={`t-${unit.id}`} defaultValue={unit.unit_type} className={smallInput} />
            </Field>
            <Field label="Rent (KES)" htmlFor={`r-${unit.id}`}>
              <input
                id={`r-${unit.id}`}
                name="monthly_rent"
                inputMode="decimal"
                defaultValue={unit.monthly_rent ?? ""}
                className={smallInput}
              />
            </Field>
            {lease ? (
              // Occupancy follows the lease; end the lease to free the unit.
              <input type="hidden" name="status" value="occupied" />
            ) : (
              <Field label="Status" htmlFor={`s-${unit.id}`}>
                <select id={`s-${unit.id}`} name="status" defaultValue={unit.status} className={smallInput}>
                  <option value="vacant">{STATUS_LABEL.vacant}</option>
                  <option value="maintenance">{STATUS_LABEL.maintenance}</option>
                  {/* Units marked occupied by hand before leases existed */}
                  {unit.status === "occupied" && <option value="occupied">Occupied (no lease)</option>}
                </select>
              </Field>
            )}
          </div>
          <Message state={saveState?.error ? saveState : undefined} />
          <div className="flex gap-2">
            <button className={buttonClass.primary} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
            <button type="button" onClick={() => setEditing(false)} className={buttonClass.ghost}>
              <LuX size={16} /> Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="flex flex-col gap-2 px-4 py-3">
      <div className="flex items-center gap-4">
        <span className="grid h-11 min-w-11 place-items-center rounded-xl bg-sand-100 px-2 text-sm font-bold">
          {unit.label}
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{unitTypeLabel(unit.unit_type, "label")}</div>
          <div className="text-sm text-ink-faint">
            {unit.monthly_rent != null ? `${kes.format(unit.monthly_rent)} / month` : "Rent not set"}
          </div>
        </div>
        <Badge tone={STATUS_TONE[unit.status]}>{STATUS_LABEL[unit.status]}</Badge>
        {canEditUnits && (
        <div className="flex gap-1">
          <button
            onClick={() => setEditing(true)}
            aria-label={`Edit unit ${unit.label}`}
            title="Edit"
            className="grid size-9 place-items-center rounded-xl text-ink-soft hover:bg-sand-100 hover:text-ink"
          >
            <LuPencil size={16} />
          </button>
          <form
            action={remove}
            onSubmit={(e) => {
              if (!confirm(`Delete unit ${unit.label}? This can't be undone.`)) e.preventDefault();
            }}
          >
            <input type="hidden" name="unit_id" value={unit.id} />
            <input type="hidden" name="property_id" value={propertyId} />
            <button
              aria-label={`Delete unit ${unit.label}`}
              title="Delete"
              disabled={deleting}
              className={cx(
                "grid size-9 place-items-center rounded-xl text-ink-soft hover:bg-clay-50 hover:text-clay-600",
                deleting && "opacity-50",
              )}
            >
              <LuTrash2 size={16} />
            </button>
          </form>
        </div>
        )}
      </div>
      {deleteState?.error && <Message state={deleteState} />}
      <div className="sm:pl-15">
        <UnitTenancy
          propertyId={propertyId}
          unitId={unit.id}
          unitRent={unit.monthly_rent}
          lease={lease}
          paymentsNeedApproval={!canEditUnits}
        />
      </div>
    </li>
  );
}
