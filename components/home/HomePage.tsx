import Link from "next/link";
import type { IconType } from "react-icons";
import {
  LuArrowRight,
  LuBadgeCheck,
  LuBell,
  LuBuilding2,
  LuCircleCheck,
  LuDoorOpen,
  LuFileText,
  LuHandshake,
  LuKeyRound,
  LuMapPin,
  LuMail,
  LuMegaphone,
  LuPhone,
  LuSearch,
  LuShieldCheck,
  LuSmartphone,
  LuWrench,
} from "react-icons/lu";
import { FaInstagram, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { listings } from "@/lib/listings";
import { ListingCard } from "@/components/ListingCard";
import { LoadingSubmit } from "@/components/LoadingSubmit";

type Feature = { icon: IconType; title: string; text: string };

const services: Feature[] = [
  { icon: LuKeyRound, title: "Find a House", text: "Single rooms to 2 bedrooms, searchable by area, with real rent and availability." },
  { icon: LuMegaphone, title: "List a Vacancy", text: "Landlords list a vacant unit in a minute and take it down when a tenant moves in." },
  { icon: LuDoorOpen, title: "Move-ins Made Easy", text: "New tenants get their lease, rent account and portal access from day one." },
  { icon: LuBuilding2, title: "Property Management", text: "Units, tenants, rent and repairs for every building, in one place." },
  { icon: LuSmartphone, title: "Rent by M-Pesa", text: "Tenants pay online and get a receipt the moment the payment lands." },
  { icon: LuWrench, title: "Repairs Tracked", text: "Tenants report issues and follow every step until the job is done." },
  { icon: LuFileText, title: "Leases & Records", text: "Leases, invoices and receipts kept in one place for everyone." },
  { icon: LuBell, title: "Notices to Tenants", text: "Water cuts, rent reminders and building news reach every tenant at once." },
];

const reasons: Feature[] = [
  { icon: LuBadgeCheck, title: "Only Real Vacancies", text: "Listings come from the building's own records, so a house disappears the day it's taken." },
  { icon: LuHandshake, title: "Straight to the Landlord", text: "Talk directly to the landlord or caretaker. No agents in between, no viewing fees." },
  { icon: LuMapPin, title: "Search by Area", text: "Find houses in the estate you want, from Milimani to Roysambu, within your budget." },
  { icon: LuShieldCheck, title: "Transparent Management", text: "Landlords see rent, arrears and repairs as they happen, not at month end." },
];

const stats = [
  { value: 186, label: "Houses to rent" },
  { value: 42, label: "Estates covered" },
  { value: 120, label: "Buildings managed" },
  { value: 5, label: "Towns" },
];

const testimonials = [
  {
    name: "Wanjiku Muthoni",
    role: "Teacher, Nairobi",
    quote:
      "I found a bedsitter in Kilimani on Kwarko and called the caretaker straight from the listing. I viewed it the same evening and moved in that weekend.",
  },
  {
    name: "David Ochieng",
    role: "Engineer, Kisumu",
    quote:
      "I relocated from Kisumu to Westlands for work. Kwarko shortlisted realistic options within my budget and negotiated professionally with the landlord.",
  },
  {
    name: "Amina Hassan",
    role: "Landlord, Mombasa",
    quote:
      "When a unit falls vacant I list it from my phone. It comes off the site once the new tenant is moved in, so I never get calls for houses that are taken.",
  },
];

const popularAreas = ["Westlands", "Kilimani", "Nyali", "Ruiru", "Milimani"];

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
}

export function HomePage() {
  return (
    <>
      {/* Hero: full-bleed photo fading into navy, headline left, intro + search right */}
      <section className="kw-hero" style={{ backgroundImage: "url('/images/hero_bg_2.jpg')" }}>
        <div className="container">
          <div className="row align-items-end g-5">
            <div className="col-lg-6" data-aos="fade-up">
              <h1>
                Find a place you&apos;ll <strong>love coming home to</strong>
              </h1>
            </div>
            <div className="col-lg-6" data-aos="fade-up" data-aos-delay="150">
              <p>
                Vacant houses listed directly by landlords, from single rooms to 2 bedrooms. Search your area and call
                the landlord or caretaker straight away.
              </p>
              <form action="/properties" className="kw-search" role="search">
                <LuMapPin className="kw-search-pin" aria-hidden />
                <input
                  type="text"
                  name="q"
                  aria-label="Search by area or estate"
                  placeholder="Area or estate, e.g. Milimani"
                />
                <LoadingSubmit className="kw-search-btn">
                  <LuSearch aria-hidden />
                  <span className="visually-hidden">Search</span>
                </LoadingSubmit>
              </form>
              <div className="kw-hero-tags">
                {popularAreas.map((area) => (
                  <Link key={area} href={`/properties?q=${encodeURIComponent(area)}`}>
                    {area}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured listings */}
      <section className="kw-section">
        <div className="container">
          <div className="row align-items-end mb-5">
            <div className="col-lg-7">
              <span className="kw-eyebrow">Vacant now</span>
              <h2 className="kw-title mb-0">Houses to rent</h2>
            </div>
            <div className="col-lg-5 text-lg-end mt-4 mt-lg-0">
              <Link href="/properties" className="btn kw-btn-plain">
                View all houses <LuArrowRight className="ms-1" aria-hidden />
              </Link>
            </div>
          </div>
          <div className="row g-4">
            {listings.slice(0, 6).map((l, i) => (
              <div className="col-md-6 col-lg-4" key={l.id} data-aos="fade-up" data-aos-delay={(i % 3) * 100}>
                <ListingCard listing={l} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What we do: icon grid */}
      <section className="kw-section kw-sand">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <span className="kw-eyebrow">What we do</span>
            <h2 className="kw-title">Renting, from vacancy to move-in</h2>
          </div>
          <div className="row gy-5">
            {services.map(({ icon: Icon, title, text }, i) => (
              <div className="col-6 col-lg-3" key={title} data-aos="fade-up" data-aos-delay={(i % 4) * 80}>
                <div className="kw-feature">
                  <div className="kw-feature-icon">
                    <Icon strokeWidth={1.4} aria-hidden />
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For landlords: text left, framed image right */}
      <section className="kw-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6" data-aos="fade-up">
              <span className="kw-eyebrow">For landlords</span>
              <h2 className="kw-title">Your building, managed without the back-and-forth</h2>
              <p className="kw-lead">
                List vacant units for tenants to find, then run the building from your phone. Tenants pay rent and
                report repairs in the Kwarko portal, and you see every shilling and every job as it happens.
              </p>
              <ul className="kw-checks">
                <li>
                  <LuCircleCheck size={20} aria-hidden /> List a vacant unit on Kwarko in a minute
                </li>
                <li>
                  <LuCircleCheck size={20} aria-hidden /> Rent collected by M-Pesa, with receipts sent automatically
                </li>
                <li>
                  <LuCircleCheck size={20} aria-hidden /> Costly repairs come to you for approval before work starts
                </li>
                <li>
                  <LuCircleCheck size={20} aria-hidden /> Leases, invoices and arrears in one dashboard
                </li>
              </ul>
              <Link href="/signup" className="btn btn-primary">
                List your property
              </Link>
            </div>
            <div className="col-lg-6" data-aos="fade-up" data-aos-delay="150">
              <div className="kw-media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/hero_bg_1.jpg" alt="Interior of a managed home" loading="lazy" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Kwarko: navy band with counters */}
      <section className="kw-section kw-band">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <span className="kw-eyebrow">Why Kwarko</span>
            <h2 className="kw-title">Renting, done honestly</h2>
          </div>
          <div className="row gy-5">
            {reasons.map(({ icon: Icon, title, text }, i) => (
              <div className="col-md-6 col-lg-3" key={title} data-aos="fade-up" data-aos-delay={i * 80}>
                <div className="kw-feature">
                  <div className="kw-feature-icon">
                    <Icon strokeWidth={1.4} aria-hidden />
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="row section-counter kw-stats text-center gy-4">
            {stats.map((s) => (
              <div className="col-6 col-lg-3 kw-stat" key={s.label}>
                <span className="number">
                  <span className="countup">{s.value}</span>
                </span>
                <span className="caption">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="kw-section kw-sand">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <span className="kw-eyebrow">Testimonials</span>
            <h2 className="kw-title">What clients say</h2>
          </div>
          <div className="row g-4">
            {testimonials.map((t, i) => (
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

      {/* Get in touch: image left, details right */}
      <section className="kw-contact">
        <div
          className="kw-contact-img"
          role="img"
          aria-label="Modern home at dusk"
          style={{ backgroundImage: "url('/images/hero_bg_3.jpg')" }}
        />
        <div className="kw-contact-body">
          <span className="kw-eyebrow">Get in touch</span>
          <h2 className="kw-title">Need help finding a house?</h2>
          <p className="kw-lead mb-4">
            Tell us the area and budget you have in mind, or ask about listing your own building. We&apos;ll get back
            to you within one working day.
          </p>
          <div className="kw-contact-row">
            <LuPhone size={24} aria-hidden />
            <a href="tel:+254723817457">+254 723 817 457</a>
          </div>
          <div className="kw-contact-row">
            <LuMail size={24} aria-hidden />
            <a href="mailto:support@kwarko.co.ke">support@kwarko.co.ke</a>
          </div>
          <div className="kw-contact-row small">
            <LuMapPin size={22} aria-hidden />
            Nakuru, Kenya
          </div>
          <div className="kw-social">
            <a href="https://wa.me/254723817457" aria-label="WhatsApp">
              <FaWhatsapp />
            </a>
            <a href="https://instagram.com" aria-label="Instagram">
              <FaInstagram />
            </a>
            <a href="https://twitter.com" aria-label="X / Twitter">
              <FaXTwitter />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
