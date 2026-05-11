import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description: "Kwarko is a Kenya-focused property team helping buyers, sellers, and renters across the country.",
};

export default function AboutPage() {
  return (
    <>
      <div className="hero page-inner overlay" style={{ backgroundImage: "url('/images/hero_bg_3.jpg')" }}>
        <div className="container">
          <div className="row justify-content-center align-items-center">
            <div className="col-lg-9 text-center mt-5">
              <h1 className="heading" data-aos="fade-up">
                About
              </h1>
              <nav aria-label="breadcrumb" data-aos="fade-up" data-aos-delay="200">
                <ol className="breadcrumb text-center justify-content-center">
                  <li className="breadcrumb-item">
                    <Link href="/">Home</Link>
                  </li>
                  <li className="breadcrumb-item active text-white-50" aria-current="page">
                    About
                  </li>
                </ol>
              </nav>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="row text-left mb-5">
            <div className="col-12">
              <h2 className="font-weight-bold heading text-primary mb-4">About Us</h2>
            </div>
            <div className="col-lg-6">
              <p className="text-black-50">
                Headquartered in Nairobi, Kwarko helps clients buy, sell, and let property across Kenya — from coastal
                apartments to highland plots — with clear communication and realistic timelines.
              </p>
              <p className="text-black-50">
                We explain stamp duty, land rent where applicable, and advocate referrals so you understand costs before
                you sign. Most of our viewings happen after work hours and on Saturdays.
              </p>
            </div>
            <div className="col-lg-6">
              <p className="text-black-50">
                Kwarko specialises in residential and commercial stock in major towns and growth corridors. Whether you
                need a family home, a letting unit, or a commercial frontage, we align stock with your budget in Kenyan
                shillings.
              </p>
              <p className="text-black-50">
                Integrity and transparency matter in land markets. We build long-term relationships with clients and
                partners based on honest comparables and disciplined follow-through.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
