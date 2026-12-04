"use client";

import { useState } from "react";
import type { IconType } from "react-icons";
import { LuEye, LuEyeOff, LuLock } from "react-icons/lu";

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & { id: string };

/** Labelled input with a leading icon and an error line underneath. */
export function AuthField({
  label,
  icon: Icon,
  error,
  required,
  trailing,
  ...input
}: InputProps & { label: string; icon: IconType; error?: string; trailing?: React.ReactNode }) {
  const errorId = `${input.id}-error`;
  return (
    <div className="auth-field">
      <label htmlFor={input.id}>
        {label}
        {required && <span className="auth-req"> *</span>}
      </label>
      <div className={`auth-input${error ? " has-error" : ""}`}>
        <Icon className="auth-input-icon" aria-hidden />
        <input {...input} aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined} />
        {trailing}
      </div>
      {error && (
        <p className="auth-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Password input with a show/hide toggle. */
export function PasswordField(props: InputProps & { label: string; error?: string }) {
  const [shown, setShown] = useState(false);
  return (
    <AuthField
      {...props}
      icon={LuLock}
      type={shown ? "text" : "password"}
      trailing={
        <button
          type="button"
          className="auth-eye"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
        >
          {shown ? <LuEye aria-hidden /> : <LuEyeOff aria-hidden />}
        </button>
      }
    />
  );
}
