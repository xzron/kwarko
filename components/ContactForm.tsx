"use client";

import { useState } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { LuSend } from "react-icons/lu";

const SUPPORT_EMAIL = "support@kwarko.co.ke";
const WHATSAPP_NUMBER = "254723817457";

/**
 * Contact form with no backend: it hands the message to the visitor's email app
 * (or WhatsApp) already addressed to Kwarko, so nothing is lost in a dead form.
 */
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [opened, setOpened] = useState<"" | "email" | "whatsapp">("");

  function compose() {
    if (!name.trim() || !message.trim()) {
      setError("Please add your name and a message.");
      return null;
    }
    setError("");
    const lines = [message.trim(), "", `— ${name.trim()}`, email.trim()].filter((l, i) => i < 3 || l);
    return { subject: subject.trim() || `Enquiry from ${name.trim()}`, body: lines.join("\n") };
  }

  function sendEmail(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const msg = compose();
    if (!msg) return;
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(msg.subject)}&body=${encodeURIComponent(msg.body)}`;
    setOpened("email");
  }

  function sendWhatsApp() {
    const msg = compose();
    if (!msg) return;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`${msg.subject}\n\n${msg.body}`)}`, "_blank", "noopener");
    setOpened("whatsapp");
  }

  return (
    <form className="kw-form" onSubmit={sendEmail} noValidate>
      <div className="row g-3">
        <div className="col-sm-6">
          <label htmlFor="c-name">Your name</label>
          <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
        </div>
        <div className="col-sm-6">
          <label htmlFor="c-email">Your email (optional)</label>
          <input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div className="col-12">
          <label htmlFor="c-subject">Subject</label>
          <input id="c-subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Book a demo" />
        </div>
        <div className="col-12">
          <label htmlFor="c-message">Message</label>
          <textarea
            id="c-message"
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us about your property or what you're looking for"
            required
          />
        </div>
      </div>

      {error && (
        <p className="kw-form-error" role="alert">
          {error}
        </p>
      )}
      {opened && !error && (
        <p className="kw-form-note" role="status">
          {opened === "email"
            ? "Your email app should open with the message ready. Press send there to reach us."
            : "WhatsApp should open with the message ready. Press send there to reach us."}
        </p>
      )}

      <div className="kw-form-actions">
        <button type="submit" className="btn btn-primary">
          <LuSend className="me-2" aria-hidden />
          Send by email
        </button>
        <button type="button" className="btn kw-btn-outline" onClick={sendWhatsApp}>
          <FaWhatsapp className="me-2" aria-hidden />
          Send on WhatsApp
        </button>
      </div>
    </form>
  );
}
