import Link from "next/link";
import type { IconType } from "react-icons";
import {
  LuArrowRight,
  LuBadgeCheck,
  LuBath,
  LuBedDouble,
  LuBuilding2,
  LuCircleCheck,
  LuFileText,
  LuHandshake,
  LuHouse,
  LuKeyRound,
  LuMap,
  LuMapPin,
  LuMail,
  LuPhone,
  LuScale,
  LuShieldCheck,
  LuSmartphone,
  LuTag,
  LuWrench,
} from "react-icons/lu";
import { FaInstagram, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { featuredListings } from "@/lib/listings";

type Feature = { icon: IconType; title: string; text: string };

const services: Feature[] = [
  { icon: LuHouse, title: "Buy a Home", text: "Verified apartments, maisonettes and townhouses with clear pricing." },
  { icon: LuKeyRound, title: "Rent", text: "Furnished and unfurnished lets, with honest photos and real availability." },
  { icon: LuTag, title: "Sell", text: "Photos, listing and buyer viewings handled for you, start to finish." },
  { icon: LuMap, title: "Land & Plots", text: "Plots in growth corridors, with help on searches and title checks." },
  { icon: LuBuilding2, title: "Property Management", text: "We find tenants, collect rent and look after the building for you." },
  { icon: LuSmartphone, title: "Rent by M-Pesa", text: "Tenants pay online and get a receipt the moment the payment lands." },
  { icon: LuWrench, title: "Repairs Tracked", text: "Tenants report issues and follow every step until the job is done." },
  { icon: LuFileText, title: "Leases & Records", text: "Leases, invoices and receipts kept in one place for everyone." },
];

const reasons: Feature[] = [
  { icon: LuBadgeCheck, title: "Verified Listings", text: "Every home is visited and checked before it goes live, so what you see is what you get." },
  { icon: LuScale, title: "Due Diligence", text: "We work with reputable advocates and encourage land searches before you commit." },
  { icon: LuHandshake, title: "Agents Who Know the Area", text: "Local agents who know pricing, schools and commute times in their neighbourhoods." },
  { icon: LuShieldCheck, title: "Transparent Management", text: "Landlords see rent, arrears and repairs as they happen, not at month end." },
];

const stats = [
  { value: 186, label: "Active listings" },
  { value: 107, label: "Homes for sale" },
  { value: 56, label: "To let countrywide" },
  { value: 32, label: "Licensed agents" },
];

const testimonials = [
  {
    name: "Wanjiku Muthoni",
    role: "Teacher, Nairobi",
    quote:
      "We bought our first apartment in Kilimani through Kwarko. Viewings were punctual, paperwork was explained clearly, and we felt supported from offer to handover.",
  },
  {
    name: "David Ochieng",
    role: "Engineer, Kisumu",
    quote:
      "I relocated from Kisumu to Westlands for work. Kwarko shortlisted realistic options within my budget and negotiated professionally with the landlord.",
  },
  {
    name: "Amina Hassan",
    role: "Small business owner, Mombasa",
    quote:
      "Selling our family home in Mombasa felt daunting. The team handled photos, listings, and buyer visits, and we closed in under two months.",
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
          <span className="kw-eyebrow" data-aos="fade-up">
            Homes &amp; land across Kenya
          </span>
          <div className="row align-items-end g-5">
            <div className="col-lg-6" data-aos="fade-up">
              <h1>
                Find a place you&apos;ll <strong>love coming home to</strong>
              </h1>
            </div>
            <div className="col-lg-6" data-aos="fade-up" data-aos-delay="150">
              <p>
                Buy, rent or sell with agents who know the neighbourhood. Landlords get rent collection, repairs and
                records handled in one place.
              </p>
              <form action="/properties" className="kw-search" role="search">
                <input
                  type="text"
                  name="q"
                  aria-label="Search by city or estate"
                  placeholder="City or estate, e.g. Westlands"
                />
                <button type="submit" className="btn btn-primary">
                  Search
                </button>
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
              <span className="kw-eyebrow">Featured</span>
              <h2 className="kw-title mb-0">Popular properties</h2>
            </div>
            <div className="col-lg-5 text-lg-end mt-4 mt-lg-0">
              <Link href="/properties" className="btn kw-btn-outline">
                View all properties <LuArrowRight className="ms-1" aria-hidden />
              </Link>
            </div>
          </div>
          <div className="row g-4">
            {featuredListings.slice(0, 6).map((p, i) => (
              <div className="col-md-6 col-lg-4" key={p.title} data-aos="fade-up" data-aos-delay={(i % 3) * 100}>
                <Link href="/property" className="kw-card">
                  <div className="kw-card-img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.title} loading="lazy" />
                  </div>
                  <div className="kw-card-body">
                    <div className="kw-card-price">{p.price}</div>
                    <div className="kw-card-title">{p.title}</div>
                    <div className="kw-card-city">
                      <LuMapPin className="me-1" aria-hidden />
                      {p.city}
                    </div>
                    <div className="kw-card-specs">
                      <span>
                        <LuBedDouble aria-hidden /> 2 beds
                      </span>
                      <span>
                        <LuBath aria-hidden /> 2 baths
                      </span>
                    </div>
                  </div>
                </Link>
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
            <h2 className="kw-title">Everything property, in one place</h2>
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
                Hand us the keys and follow everything from your phone. Your tenants pay rent and report repairs in
                the Kwarko portal, and you see every shilling and every job as it happens.
              </p>
              <ul className="kw-checks">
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
              <Link href="/contact" className="btn btn-primary">
                Talk to us about management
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
            <h2 className="kw-title">Property, done honestly</h2>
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
          <h2 className="kw-title">Let&apos;s find the right place for you</h2>
          <p className="kw-lead mb-4">
            Looking to buy, rent, sell or hand over a building? Call, write, or book a viewing, and an agent will get
            back to you within one working day.
          </p>
          <div className="kw-contact-row">
            <LuPhone size={24} aria-hidden />
            <a href="tel:+254706000890">+254 706 000 890</a>
          </div>
          <div className="kw-contact-row">
            <LuMail size={24} aria-hidden />
            <a href="mailto:info@kwarko.com">info@kwarko.com</a>
          </div>
          <div className="kw-contact-row small">
            <LuMapPin size={22} aria-hidden />
            2nd Floor, International House, Mama Ngina Street, Nairobi
          </div>
          <div className="kw-social">
            <a href="https://wa.me/254706000890" aria-label="WhatsApp">
              <FaWhatsapp />
            </a>
            <a href="https://instagram.com" aria-label="Instagram">
              <FaInstagram />
            </a>
            <a href="https://twitter.com" aria-label="X / Twitter">
              <FaXTwitter />
            </a>
          </div>
          <div className="mt-4">
            <Link href="/contact" className="btn btn-primary">
              Book a viewing
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
