"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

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
    if (!validate()) return;

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setMessage({ type: "err", text: error.message || "Login failed. Check your email and password." });
      return;
    }
    setMessage({ type: "ok", text: "Signed in successfully." });
    const next = new URLSearchParams(window.location.search).get("next");
    // Full page load: the portal uses its own (Tailwind) stylesheet stack.
    window.location.assign(next && next.startsWith("/") && !next.startsWith("//") ? next : "/portal");
  }

  return (
    <main className="main">
      <section className="form-section">
        <form method="POST" id="login-form" onSubmit={onSubmit}>
          <div className="go-back">
            <Link href="/">
              <i className="fa-solid fa-arrow-left" /> Go Back
            </Link>
          </div>
          <div className="input-container">
            <h2 className="form-title">Log In</h2>
            <div className="input-wrapper">
              <label htmlFor="email">Email </label>
              <div className="input-div">
                <input
                  type="email"
                  name="email"
                  id="email"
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
              <label htmlFor="password">Password </label>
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
            <div className="submitBtn-container">
              <input type="submit" value="Login" />
            </div>
            <div className="login-statement">
              <p>
                Don&apos;t have an account ? <Link href="/signup">Sign up</Link>
              </p>
            </div>
            {message && (
              <p className={message.type === "ok" ? "success-message" : "error-message"}>{message.text}</p>
            )}
          </div>
        </form>
      </section>
    </main>
  );
}
