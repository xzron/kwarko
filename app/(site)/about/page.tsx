import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us | Kwarko",
  description: "Kwarko is a Kenya-focused property team helping buyers, sellers, and renters across the country.",
};

export default function AboutPage() {
  return (
    <>
      {/* Hero Section */}
      <div className="hero page-inner overlay" style={{ backgroundImage: "url('/images/hero_bg_3.jpg')" }}>
        <div className="container">
          <div className="row justify-content-center align-items-center">
            <div className="col-lg-9 text-center mt-5">
              <h1 className="heading" data-aos="fade-up">
                About Us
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

      {/* Main Story Section */}
      <div className="section pb-0">
        <div className="container">
          <div className="row text-left mb-5 justify-content-between align-items-center">
            <div className="col-lg-5 mb-4 mb-lg-0">
              <h2 className="font-weight-bold heading text-primary mb-4" data-aos="fade-up">
                Your Trusted Partner in Kenyan Real Estate
              </h2>
              <p className="text-black-50" data-aos="fade-up" data-aos-delay="100">
                Headquartered in Nairobi, Kwarko helps clients navigate the dynamic property landscape across Kenya — 
                from coastal apartments in Nyali to highland plots in Nakuru and premier suburbs like Karen and Kilimani.
              </p>
              <p className="text-black-50" data-aos="fade-up" data-aos-delay="200">
                We believe that clear communication and realistic timelines are paramount. Whether you are finding a family home 
                or selecting letting units, we align properties accurately with your budget in Kenyan Shillings.
              </p>
            </div>
            <div className="col-lg-6">
              <div className="bg-light p-4 p-md-5 rounded" data-aos="fade-up" data-aos-delay="300">
                <h3 className="h5 font-weight-bold text-primary mb-3">Navigating Due Diligence Together</h3>
                <p className="text-black-50 small">
                  Integrity matters in land and housing markets. We proactively walk you through standard stamp duty, 
                  land rent disclosures, and coordinate trusted advocate referrals. 
                </p>
                <p className="text-black-50 small mb-0">
                  Understanding hidden operational costs before signing protects your investment. To respect your busy 
                  schedule, the majority of our standard viewings are conveniently organized after work hours and on Saturdays.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Core Pillars / Values Section */}
      <div className="section bg-light">
        <div className="container">
          <div className="row justify-content-center text-center mb-5">
            <div className="col-lg-6">
              <h2 className="font-weight-bold heading text-primary mb-3">Our Core Pillars</h2>
              <p className="text-black-50">The values guiding every handshake, property tour, and closing transaction.</p>
            </div>
          </div>
          <div className="row">
            <div className="col-md-6 col-lg-4" data-aos="fade-up" data-aos-delay="100">
              <div className="box-feature bg-white p-4 h-100 rounded shadow-sm border-0">
                <span className="flaticon-house mb-3 d-block text-primary fs-2" />
                <h3 className="h5 font-weight-bold text-black mb-3">Radical Transparency</h3>
                <p className="text-black-50 small mb-0">
                  No artificial markups or unverified pricing. We present verified local market comparables so you make offers with confidence.
                </p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4" data-aos="fade-up" data-aos-delay="200">
              <div className="box-feature bg-white p-4 h-100 rounded shadow-sm border-0">
                <span className="flaticon-building mb-3 d-block text-primary fs-2" />
                <h3 className="h5 font-weight-bold text-black mb-3">Rigorous Verification</h3>
                <p className="text-black-50 small mb-0">
                  We verify listings and advocate official Ministry of Lands registry searches to filter out encumbrances early in the process.
                </p>
              </div>
            </div>
            <div className="col-md-6 col-lg-4 mx-auto mt-4 mt-lg-0" data-aos="fade-up" data-aos-delay="300">
              <div className="box-feature bg-white p-4 h-100 rounded shadow-sm border-0">
                <span className="flaticon-house-3 mb-3 d-block text-primary fs-2" />
                <h3 className="h5 font-weight-bold text-black mb-3">Long-term Relationships</h3>
                <p className="text-black-50 small mb-0">
                  Our professional interaction doesn’t expire at property handover. We actively support long-term tenancy management and secondary sales.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats/Counter Section to Break Up Prose */}
      <div className="section section-4">
        <div className="container">
          <div className="row section-counter text-center">
            <div className="col-6 col-md-3" data-aos="fade-up" data-aos-delay="100">
              <div className="counter-wrap mb-4 mb-lg-0">
                <span className="number d-block h2 text-primary font-weight-bold mb-1">180+</span>
                <span className="caption text-black-50 small">Verified Active Listings</span>
              </div>
            </div>
            <div className="col-6 col-md-3" data-aos="fade-up" data-aos-delay="200">
              <div className="counter-wrap mb-4 mb-lg-0">
                <span className="number d-block h2 text-primary font-weight-bold mb-1">30+</span>
                <span className="caption text-black-50 small">Licensed Partner Agents</span>
              </div>
            </div>
            <div className="col-6 col-md-3" data-aos="fade-up" data-aos-delay="300">
              <div className="counter-wrap mb-0">
                <span className="number d-block h2 text-primary font-weight-bold mb-1">8+</span>
                <span className="caption text-black-50 small">Counties Covered</span>
              </div>
            </div>
            <div className="col-6 col-md-3" data-aos="fade-up" data-aos-delay="400">
              <div className="counter-wrap mb-0">
                <span className="number d-block h2 text-primary font-weight-bold mb-1">100%</span>
                <span className="caption text-black-50 small">Search Due Diligence</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Call to Action */}
      <div className="section bg-light py-5">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-7 py-4">
              <h2 className="font-weight-bold heading text-primary mb-3">Ready to Discuss Your Next Space?</h2>
              <p className="text-black-50 mb-4">
                Whether listing your development or buying your first residential property, our registered agent network is available to consult.
              </p>
              <Link href="/contact" className="btn btn-primary py-3 px-5 rounded ">
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}