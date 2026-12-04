"use client";

import { useFormStatus } from "react-dom";
import { Spinner } from "./ui";

type Props = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
  /** Shown before the label; swapped for a spinner while this button's submit is running. */
  icon?: React.ReactNode;
  /** Label while running, e.g. "Saving…". Defaults to the normal label. */
  pendingLabel?: React.ReactNode;
  spinnerSize?: number;
};

/**
 * Submit button that shows a spinner while its form's action runs.
 * Must be rendered inside the <form>. With several submit buttons in one form
 * (Approve / Decline), only the one that was clicked spins; all are disabled.
 */
export function SubmitButton({ icon, pendingLabel, spinnerSize = 16, children, disabled, name, value, ...rest }: Props) {
  const { pending, data } = useFormStatus();
  const mine = pending && (name == null || data?.get(name) === String(value));
  return (
    <button type="submit" name={name} value={value} disabled={disabled || pending} aria-busy={mine || undefined} {...rest}>
      {mine ? <Spinner size={spinnerSize} /> : icon}
      {mine && pendingLabel != null ? pendingLabel : children}
    </button>
  );
}
