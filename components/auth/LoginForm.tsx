"use client";

import Link from "next/link";
import { useState } from "react";
import { LuArrowRight, LuMail } from "react-icons/lu";
import { createClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthField, PasswordField } from "@/components/auth/fields";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  function validate() {
    let ok = true;
    setEmailError("");
    setPasswordError("");
    if (!email.trim()) {
      setEmailError("Please fill in this field");
      ok = false;
    }
    if (!password.trim()) {
      setPasswordError("Please fill in this field");
      ok = false;
    }
    return ok;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (!validate() || loading) return;

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        setMessage({ type: "err", text: error.message || "Login failed. Check your email and password." });
        setLoading(false);
        return;
      }
    } catch {
      setMessage({ type: "err", text: "We couldn't reach the server. Check your connection and try again." });
      setLoading(false);
      return;
    }
    // Keep the spinner going until the portal has loaded.
    setMessage({ type: "ok", text: "Signed in. Opening your portal…" });
    const next = new URLSearchParams(window.location.search).get("next");
    // Full page load: the portal uses its own (Tailwind) stylesheet stack.
    window.location.assign(next && next.startsWith("/") && !next.startsWith("//") ? next : "/portal");
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to access your account">
      <form method="POST" id="login-form" className="auth-form" onSubmit={onSubmit}>
        <AuthField
          id="email"
          name="email"
          type="email"
          label="Email address"
          icon={LuMail}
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
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onInput={() => setPasswordError("")}
          error={passwordError}
        />
        {message && (
          <p
            className={`auth-banner ${message.type === "ok" ? "is-ok" : "is-err"}`}
            role={message.type === "err" ? "alert" : "status"}
          >
            {message.text}
          </p>
        )}
        <button type="submit" className="auth-submit" disabled={loading} aria-busy={loading || undefined}>
          {loading ? (
            <>
              <span className="kw-spinner" aria-hidden /> Logging in…
            </>
          ) : (
            <>
              Log in <LuArrowRight aria-hidden />
            </>
          )}
        </button>
        <p className="auth-switch">
          <span>
            Don&apos;t have an account? <Link href="/signup">Sign up</Link>
          </span>
        </p>
      </form>
    </AuthShell>
  );
}
