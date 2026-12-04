"use client";

import Link from "next/link";
import { useState } from "react";
import { LuArrowRight, LuMail, LuPhone, LuUser } from "react-icons/lu";
import { createClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthField, PasswordField } from "@/components/auth/fields";

export function SignupForm({ initialEmail = "" }: { initialEmail?: string }) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  function validate() {
    let ok = true;
    setEmailError("");
    setPasswordError("");
    setConfirmError("");
    if (!email.trim()) {
      setEmailError("Please fill in this field");
      ok = false;
    }
    if (!password.trim()) {
      setPasswordError("Please fill in this field");
      ok = false;
    } else if (password.length < 8) {
      setPasswordError("Use at least 8 characters");
      ok = false;
    }
    if (!confirm.trim()) {
      setConfirmError("Please fill in this field");
      ok = false;
    } else if (password !== confirm) {
      setConfirmError("Passwords don't match");
      ok = false;
    }
    return ok;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    if (!validate() || loading) return;

    setLoading(true);
    let result;
    try {
      const supabase = createClient();
      result = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() || null, phone: phone.trim() || null },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/portal`,
        },
      });
    } catch {
      setBanner({ type: "err", text: "We couldn't reach the server. Check your connection and try again." });
      setLoading(false);
      return;
    }
    const { data, error } = result;
    if (error) {
      setBanner({ type: "err", text: error.message || "Registration failed. Please try again." });
      setLoading(false);
      return;
    }
    if (data.session) {
      // Keep the spinner going until the portal has loaded.
      // Email confirmation is off: the user is already signed in.
      // Full page load: the portal uses its own (Tailwind) stylesheet stack.
      window.location.assign("/portal");
    } else {
      setBanner({ type: "ok", text: "Almost there! Check your email to confirm your account." });
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Find, rent and manage homes with Kwarko">
      <form method="POST" id="register-form" className="auth-form" onSubmit={onSubmit}>
        <div className="auth-row">
          <AuthField
            id="full-name"
            name="full-name"
            label="Full name"
            icon={LuUser}
            autoComplete="name"
            placeholder="Jane Wanjiku"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <AuthField
            id="phone"
            name="phone"
            type="tel"
            label="Phone"
            icon={LuPhone}
            autoComplete="tel"
            placeholder="07XX XXX XXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <AuthField
          id="email"
          name="email"
          type="email"
          label="Email address"
          icon={LuMail}
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onInput={() => setEmailError("")}
          error={emailError}
        />
        <PasswordField
          id="password"
          name="password"
          label="Password"
          required
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onInput={() => setPasswordError("")}
          error={passwordError}
        />
        <PasswordField
          id="confirm-password"
          name="confirm-password"
          label="Confirm password"
          required
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onInput={() => setConfirmError("")}
          error={confirmError}
        />
        {banner && (
          <p
            className={`auth-banner ${banner.type === "ok" ? "is-ok" : "is-err"}`}
            role={banner.type === "err" ? "alert" : "status"}
          >
            {banner.text}
          </p>
        )}
        <button type="submit" className="auth-submit" disabled={loading} aria-busy={loading || undefined}>
          {loading ? (
            <>
              <span className="kw-spinner" aria-hidden /> Creating account…
            </>
          ) : (
            <>
              Create account <LuArrowRight aria-hidden />
            </>
          )}
        </button>
        <p className="auth-switch">
          <span>
            Already have an account? <Link href="/login">Log in</Link>
          </span>
        </p>
      </form>
    </AuthShell>
  );
}
