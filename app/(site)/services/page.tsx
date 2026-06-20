import type { Metadata } from "next";
import Link from "next/link";
import { TestimonialSliderInit } from "@/components/sliders/TestimonialSliderInit";

export const metadata: Metadata = {
  title: "Services",
  description: "Explore premium real estate services with Kwarko across Kenya.",
};

export default function ServicesPage() {
  return (
    <>
      <div className="hero page-inner overlay" style={{ backgroundImage: "url('/images/hero_bg_1.jpg')" }}>
        <div className="container">
          <div className="row justify-content-center align-items-center">
            <div className="col-lg-9 text-center mt-5">
              <h1 className="heading" data-aos="fade-up">
                Real Estate Services
              </h1>
              <nav aria-label="breadcrumb" data-aos="fade-up" data-aos-delay="200">
                <ol className="breadcrumb text-center justify-content-center">
                  <li className="breadcrumb-item">
                    <Link href="/">Home</Link>
                  </li>
                  <li className="breadcrumb-item active text-white-50" aria-current="page">
                    Services
                  </li>
                </ol>
              </nav>
            </div>
          </div>
        </div>
      </div>

      <div className="section bg-light">
        <div className="container">
          <div className="row">
            <div className="col-6 col-lg-3" data-aos="fade-up" data-aos-delay="300">
              <div className="box-feature mb-4">
                <span className="flaticon-house mb-4 d-block" />
                <h3 className="text-black mb-3 font-weight-bold">Quality Properties</h3>
                <p className="text-black-50">
                  Curated apartments, townhouses, and standalone homes in Nairobi, Mombasa, Kisumu, Nakuru, and
                  fast-growing satellite towns.
                </p>
                <p>
                  <Link href="/properties" className="learn-more">
                    Browse stock
                  </Link>
                </p>
              </div>
            </div>
            <div className="col-6 col-lg-3" data-aos="fade-up" data-aos-delay="400">
              <div className="box-feature mb-4">
                <span className="flaticon-house-2 mb-4 d-block-3" />
                <h3 className="text-black mb-3 font-weight-bold">Top Rated Agent</h3>
                <p className="text-black-50">
                  Connect with experienced agents who are committed to guiding you through every step of your real estate
                  journey.
                </p>
                <p>
                  <Link href="/contact" className="learn-more">
                    Meet agents
                  </Link>
                </p>
              </div>
            </div>
            <div className="col-6 col-lg-3" data-aos="fade-up" data-aos-delay="500">
              <div className="box-feature mb-4">
                <span className="flaticon-building mb-4 d-block" />
                <h3 className="text-black mb-3 font-weight-bold">Property for Sale</h3>
                <p className="text-black-50">
                  Freehold and leasehold stock with indicative price ranges in Kenyan shillings, plus guidance on
                  financing with SACCOs and banks you already use.
                </p>
                <p>
                  <Link href="/properties" className="learn-more">
                    See sales
                  </Link>
                </p>
              </div>
            </div>
            <div className="col-6 col-lg-3" data-aos="fade-up" data-aos-delay="600">
              <div className="box-feature mb-4">
                <span className="flaticon-house-3 mb-4 d-block-1" />
                <h3 className="text-black mb-3 font-weight-bold">House for Sale</h3>
                <p className="text-black-50">
                  Bungalows, maisonettes, and gated-community units in Kiambu, Machakos, and Kajiado counties — ideal
                  when you outgrow a rental in the city.
                </p>
                <p>
                  <Link href="/properties" className="learn-more">
                    House listings
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="section sec-testimonials">
        <div className="container">
          <div className="row mb-5 align-items-center">
            <div className="col-md-6">
              <h2 className="font-weight-bold heading text-primary mb-4 mb-md-0">Customer Reviews</h2>
            </div>
            <div className="col-md-6 text-md-end">
              <div id="testimonial-nav">
                <span className="prev" data-controls="prev">
                  Prev
                </span>
                <span className="next" data-controls="next">
                  Next
                </span>
              </div>
            </div>
          </div>
          <div className="testimonial-slider-wrap">
            <div className="testimonial-slider">
              <div className="item">
                <div className="testimonial">
                  {/* Clean User Icon Placeholder */}
                  <div className="d-flex align-items-center justify-content-center bg-light rounded-circle mb-4" style={{ width: '80px', height: '80px', color: '#6c757d' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" className="bi bi-person-fill" viewBox="0 0 16 16">
                      <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>
                    </svg>
                  </div>
                  <div className="rate">
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                  </div>
                  <h3 className="h5 text-primary mb-4">James Kariuki</h3>
                  <blockquote>
                    <p>
                      &ldquo;Kwarko helped us compare two apartments in South C. They were upfront about service charges
                      and borehole water — no surprises at handover.&rdquo;
                    </p>
                  </blockquote>
                  <p className="text-black-50">Buyer, Nairobi</p>
                </div>
              </div>
              <div className="item">
                <div className="testimonial">
                  {/* Clean User Icon Placeholder */}
                  <div className="d-flex align-items-center justify-content-center bg-light rounded-circle mb-4" style={{ width: '80px', height: '80px', color: '#6c757d' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" className="bi bi-person-fill" viewBox="0 0 16 16">
                      <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>
                    </svg>
                  </div>
                  <div className="rate">
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                  </div>
                  <h3 className="h5 text-primary mb-4">Zawadi Mwadime</h3>
                  <blockquote>
                    <p>
                      &ldquo;We sold our parents&rsquo; home in Mtwapa while living abroad. Video walk-throughs and a
                      local lawyer introduction made it manageable.&rdquo;
                    </p>
                  </blockquote>
                  <p className="text-black-50">Seller, Kilifi County</p>
                </div>
              </div>
              <div className="item">
                <div className="testimonial">
                  {/* Clean User Icon Placeholder */}
                  <div className="d-flex align-items-center justify-content-center bg-light rounded-circle mb-4" style={{ width: '80px', height: '80px', color: '#6c757d' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" className="bi bi-person-fill" viewBox="0 0 16 16">
                      <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>
                    </svg>
                  </div>
                  <div className="rate">
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                    <span className="icon-star text-warning" />
                  </div>
                  <h3 className="h5 text-primary mb-4">Eric Kiprop</h3>
                  <blockquote>
                    <p>
                      &ldquo;I leased warehouse space along Outering Road. Kwarko coordinated with the landlord&rsquo;s
                      facility team and we moved in on schedule.&rdquo;
                    </p>
                  </blockquote>
                  <p className="text-black-50">SME owner, Nairobi</p>
                </div>
              </div>
            </div>
            <TestimonialSliderInit />
          </div>
        </div>
      </div>
    </>
  );
}