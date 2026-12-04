"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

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

  function togglePw(icon: HTMLElement, input: HTMLInputElement) {
    if (input.type === "password") {
      icon.classList.replace("fa-eye-slash", "fa-eye");
      input.type = "text";
    } else {
      icon.classList.replace("fa-eye", "fa-eye-slash");
      input.type = "password";
    }
  }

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
      setPasswordError("Password should contain more than 8 characters");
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
    <main className="main">
      <section className="form-section">
        <form method="POST" id="register-form" onSubmit={onSubmit}>
          <div className="go-back">
            <Link href="/">
              <i className="fa-solid fa-arrow-left" /> Go Back
            </Link>
          </div>
          <div className="input-container">
            <h2 className="form-title">Sign Up</h2>
            <div className="input-wrapper">
              <label htmlFor="full-name">Full name</label>
              <div className="input-div">
                <input
                  type="text"
                  name="full-name"
                  id="full-name"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            </div>
            <div className="input-wrapper">
              <label htmlFor="phone">Phone</label>
              <div className="input-div">
                <input
                  type="tel"
                  name="phone"
                  id="phone"
                  autoComplete="tel"
                  placeholder="07XX XXX XXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
            <div className="input-wrapper">
              <label htmlFor="email">
                Email <span> * </span>
              </label>
              <div className="input-div">
                <input
                  type="email"
                  name="email"
                  id="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onInput={() => setEmailError("")}
                />
              </div>
              <p className="input-error" id="email-error">
                {emailError}
              </p>
            </div>
            <div className="input-wrapper">
              <label htmlFor="password">
                Password <span> * </span>
              </label>
              <div className="input-div">
                <input
                  type="password"
                  name="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onInput={() => setPasswordError("")}
                />
                <i
                  className="fa-solid fa-eye-slash"
                  role="button"
                  tabIndex={0}
                  aria-label="Toggle password visibility"
                  onClick={(e) => {
                    const input = document.getElementById("password") as HTMLInputElement;
                    togglePw(e.currentTarget, input);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      const input = document.getElementById("password") as HTMLInputElement;
                      togglePw(e.currentTarget as HTMLElement, input);
                    }
                  }}
                />
              </div>
              <p className="input-error" id="password-error">
                {passwordError}
              </p>
            </div>
            <div className="input-wrapper">
              <label htmlFor="confirm-password">
                Confirm Password<span> * </span>
              </label>
              <div className="input-div">
                <input
                  type="password"
                  name="confirm-password"
                  id="confirm-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  onInput={() => setConfirmError("")}
                />
                <i
                  className="fa-solid fa-eye-slash"
                  role="button"
                  tabIndex={0}
                  aria-label="Toggle confirm password visibility"
                  onClick={(e) => {
                    const input = document.getElementById("confirm-password") as HTMLInputElement;
                    togglePw(e.currentTarget, input);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      const input = document.getElementById("confirm-password") as HTMLInputElement;
                      togglePw(e.currentTarget as HTMLElement, input);
                    }
                  }}
                />
              </div>
              <p className="input-error" id="confirm-password-error">
                {confirmError}
              </p>
            </div>
            <div className="submitBtn-container">
              <button type="submit" disabled={loading} aria-busy={loading || undefined}>
                {loading && <span className="kw-spinner" aria-hidden />}
                {loading ? "Creating account…" : "Create Account"}
              </button>
            </div>
            <div className="login-statement">
              <p>
                Already have an account ? <Link href="/login">Log in</Link>
              </p>
            </div>
            {banner && <p className={banner.type === "ok" ? "success-message" : "error-message"}>{banner.text}</p>}
          </div>
        </form>
      </section>
    </main>
  );
}
