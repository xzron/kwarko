import type { Metadata } from "next";
import Link from "next/link";
import type { IconType } from "react-icons";
import { LuArrowRight, LuBuilding2, LuLockKeyhole, LuPhone, LuWallet } from "react-icons/lu";

export const metadata: Metadata = {
  title: "About Us | Kwarko",
  description:
    "Kwarko is a Nakuru-built property management app that connects owners, caretakers and tenants — rent paid straight to your Paybill, repairs tracked, everyone on the same page.",
};

const pillars: { icon: IconType; title: string; body: string }[] = [
  {
    icon: LuWallet,
    title: "Your Money Stays Yours",
    body: "Tenants pay straight into the owner's own Paybill or till. Kwarko never holds rent — we only match each payment to the right unit.",
  },
  {
    icon: LuLockKeyhole,
    title: "Private by Design",
    body: "Each role sees only what it needs. Tenant details are never shown to neighbours, and we handle data in line with Kenya's Data Protection Act.",
  },
  {
    icon: LuBuilding2,
    title: "Built for Real Buildings",
    body: "Water readings, part payments, vacate notices and caretakers who prefer simple screens — we design for how rentals actually run here.",
  },
];

const facts = [
  { value: "3", label: "Roles in One App" },
  { value: "KES 0", label: "Rent Held by Kwarko" },
  { value: "M-Pesa", label: "Payments Matched Automatically" },
  { value: "SMS", label: "Reminders for Every Tenant" },
];

export default function AboutPage() {
  return (
    <>
      {/* Page hero: centred title + breadcrumb, at the new page-hero height */}
      <section className="kw-page-hero kw-page-hero-center" style={{ backgroundImage: "url('/images/hero_bg_3.jpg')" }}>
        <div className="container text-center">
          <h1 data-aos="fade-up">About Kwarko</h1>
          <nav aria-label="breadcrumb" data-aos="fade-up" data-aos-delay="150">
            <ol className="kw-breadcrumb">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">About</li>
            </ol>
          </nav>
        </div>
      </section>

      {/* Our story: text left, framed image right */}
      <section className="kw-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6" data-aos="fade-up">
              <span className="kw-eyebrow">Our story</span>
              <h2 className="kw-title">Built for how rentals really run</h2>
              <p className="kw-lead">
                Kwarko started in Nakuru with a simple frustration: owners chasing rent they can&apos;t see, caretakers
                juggling M-Pesa messages and paper receipts, and tenants whose repair requests disappear into a phone
                call.
              </p>
              <p className="kw-lead">
                So we built one app for all three. Owners see who has paid across every property. Caretakers handle
                readings, notices and repairs from one screen. Tenants see exactly what they owe, pay by M-Pesa and
                track every issue until it&apos;s fixed.
              </p>
            </div>
            <div className="col-lg-6" data-aos="fade-up" data-aos-delay="150">
              <div className="kw-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/hero_bg_1.jpg" alt="Interior of a home managed with Kwarko" loading="lazy" />
              </div>
            </div>
          </div>

          <div className="kw-callout mt-5" data-aos="fade-up">
            <h3>A tool for your property, not a middleman for your money</h3>
            <p>
              Rent goes directly from tenant to owner. Kwarko reads the payment, matches it to the unit and updates
              everyone — no float, no delays, no extra account to trust. Every repair gets a ticket and a status,
              every notice reaches every tenant, and every owner gets a clear monthly statement of income and expenses.
            </p>
          </div>
        </div>
      </section>

      {/* What guides us: icon grid */}
      <section className="kw-section kw-sand">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <span className="kw-eyebrow">What guides us</span>
            <h2 className="kw-title">Three promises behind every feature</h2>
          </div>
          <div className="row gy-5">
            {pillars.map(({ icon: Icon, title, body }, i) => (
              <div className="col-md-4" key={title} data-aos="fade-up" data-aos-delay={i * 100}>
                <div className="kw-feature">
                  <div className="kw-feature-icon">
                    <Icon strokeWidth={1.4} aria-hidden />
                  </div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* At a glance: navy band */}
      <section className="kw-section-sm kw-band">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <span className="kw-eyebrow">At a glance</span>
            <h2 className="kw-title mb-0">Kwarko in four numbers</h2>
          </div>
          <div className="row text-center gy-4">
            {facts.map((f, i) => (
              <div className="col-6 col-lg-3 kw-stat" key={f.label} data-aos="fade-up" data-aos-delay={i * 80}>
                <span className="number">{f.value}</span>
                <span className="caption">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="kw-section">
        <div className="container">
          <div className="kw-cta" data-aos="fade-up">
            <div>
              <span className="kw-eyebrow">Get started</span>
              <h2 className="kw-title">Ready to stop chasing rent?</h2>
              <p className="kw-lead mb-0">Book a free demo and we&apos;ll set up your first property with you.</p>
            </div>
            <div className="kw-cta-actions">
              <Link href="/contact" className="btn btn-primary">
                Book a demo <LuArrowRight className="ms-1" aria-hidden />
              </Link>
              <a href="tel:+254723817457" className="btn kw-btn-outline">
                <LuPhone className="me-2" aria-hidden />
                0723 817 457
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
