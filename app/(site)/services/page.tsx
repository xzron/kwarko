import type { Metadata } from "next";
import Link from "next/link";
import type { IconType } from "react-icons";
import { LuArrowRight, LuBuilding2, LuKeyRound, LuMegaphone, LuPhone, LuSmartphone } from "react-icons/lu";

export const metadata: Metadata = {
  title: "Services",
  description: "Rental listings and property management for landlords and tenants across Kenya.",
};

const services: { icon: IconType; title: string; text: string; href: string; cta: string }[] = [
  {
    icon: LuKeyRound,
    title: "Houses to Rent",
    text: "Single rooms, bedsitters, studios and 1 and 2 bedroom houses in Nakuru, Nairobi, Mombasa, Kisumu and Eldoret, searchable by area and budget.",
    href: "/properties",
    cta: "Find a house",
  },
  {
    icon: LuMegaphone,
    title: "List a Vacancy",
    text: "Landlords and managers list a vacant unit straight from the portal. It comes down by itself once a tenant moves in.",
    href: "/signup",
    cta: "List your house",
  },
  {
    icon: LuBuilding2,
    title: "Property Management",
    text: "Units, tenants, leases and repairs for every building, with caretakers and landlords each seeing what they need.",
    href: "/signup",
    cta: "Get started",
  },
  {
    icon: LuSmartphone,
    title: "Rent by M-Pesa",
    text: "Tenants pay to the landlord's own paybill or till. Kwarko matches each payment to the unit and sends a receipt.",
    href: "/about",
    cta: "How it works",
  },
];

const reviews = [
  {
    name: "James Kariuki",
    role: "Tenant, Nairobi",
    quote:
      "The listing showed the real rent, the deposit and that water was borehole. I called the caretaker, viewed it the next day and there were no surprises.",
  },
  {
    name: "Zawadi Mwadime",
    role: "Landlord, Kilifi County",
    quote:
      "I manage our flats in Mtwapa from abroad. I can see who has paid, approve repairs and list a unit the day it falls vacant.",
  },
  {
    name: "Eric Kiprop",
    role: "Landlord, Nairobi",
    quote:
      "Our tenants pay by M-Pesa and get a receipt straight away. Month-end used to take me a week of calls; now it's done.",
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
}

export default function ServicesPage() {
  return (
    <>
      {/* Page hero: centred title + breadcrumb, same as About */}
      <section className="kw-page-hero kw-page-hero-center" style={{ backgroundImage: "url('/images/hero_bg_1.jpg')" }}>
        <div className="container text-center">
          <h1 data-aos="fade-up">Services</h1>
          <nav aria-label="breadcrumb" data-aos="fade-up" data-aos-delay="150">
            <ol className="kw-breadcrumb">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Services</li>
            </ol>
          </nav>
        </div>
      </section>

      {/* What we offer: icon grid */}
      <section className="kw-section">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <span className="kw-eyebrow">What we offer</span>
            <h2 className="kw-title">For tenants looking and landlords letting</h2>
          </div>
          <div className="row gy-5">
            {services.map(({ icon: Icon, title, text, href, cta }, i) => (
              <div className="col-md-6 col-lg-3" key={title} data-aos="fade-up" data-aos-delay={i * 80}>
                <div className="kw-feature">
                  <div className="kw-feature-icon">
                    <Icon strokeWidth={1.4} aria-hidden />
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <Link href={href} className="kw-feature-link">
                    {cta} <LuArrowRight aria-hidden />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer reviews */}
      <section className="kw-section kw-sand">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <span className="kw-eyebrow">Testimonials</span>
            <h2 className="kw-title">Customer reviews</h2>
          </div>
          <div className="row g-4">
            {reviews.map((t, i) => (
              <div className="col-lg-4" key={t.name} data-aos="fade-up" data-aos-delay={i * 100}>
                <figure className="kw-quote m-0">
                  <span className="kw-quote-mark" aria-hidden>
                    &ldquo;
                  </span>
                  <blockquote>{t.quote}</blockquote>
                  <figcaption className="kw-quote-who">
                    <span className="kw-avatar" aria-hidden>
                      {initials(t.name)}
                    </span>
                    <span>
                      <strong>{t.name}</strong>
                      <span>{t.role}</span>
                    </span>
                  </figcaption>
                </figure>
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
              <h2 className="kw-title">Looking for a house, or have one to let?</h2>
              <p className="kw-lead mb-0">Browse vacant houses now, or tell us about your building and we&apos;ll get back to you within one working day.</p>
            </div>
            <div className="kw-cta-actions">
              <Link href="/properties" className="btn btn-primary">
                Find a house <LuArrowRight className="ms-1" aria-hidden />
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
