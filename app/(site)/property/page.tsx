import type { Metadata } from "next";
import Link from "next/link";
import { PropertyImageSliderInit } from "@/components/sliders/PropertyImageSliderInit";

export const metadata: Metadata = {
  title: "Listing",
  description: "Featured listing on Kwarko — modern homes and land across Kenya.",
};

export default function PropertyPage() {
  return (
    <>
      <div className="hero page-inner overlay" style={{ backgroundImage: "url('/images/hero_bg_3.jpg')" }}>
        <div className="container">
          <div className="row justify-content-center align-items-center">
            <div className="col-lg-9 text-center mt-5">
              <h1 className="heading" data-aos="fade-up">
                Riverside Drive — 3-bedroom apartment
              </h1>
              <nav aria-label="breadcrumb" data-aos="fade-up" data-aos-delay="200">
                <ol className="breadcrumb text-center justify-content-center">
                  <li className="breadcrumb-item">
                    <Link href="/">Home</Link>
                  </li>
                  <li className="breadcrumb-item">
                    <Link href="/properties">Properties</Link>
                  </li>
                  <li className="breadcrumb-item active text-white-50" aria-current="page">
                    Westlands, Nairobi
                  </li>
                </ol>
              </nav>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="row justify-content-between">
            <div className="col-lg-7">
              <div className="img-property-slide-wrap">
                <div className="img-property-slide">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/img_1.jpg" alt="" className="img-fluid" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/img_2.jpg" alt="" className="img-fluid" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/img_3.jpg" alt="" className="img-fluid" />
                </div>
                <PropertyImageSliderInit />
              </div>
            </div>
            <div className="col-lg-4">
              <h2 className="heading text-primary">Riverside Drive, Westlands</h2>
              <p className="meta">Nairobi County, Kenya</p>
              <p className="text-black-50">
                Bright corner unit with a wraparound balcony, backup generator in the block, and secure basement parking.
                Walking distance to Sarit Centre, expressway entry, and the CBD shuttle routes.
              </p>
              <p className="text-black-50">
                Ideal for professionals or small families wanting green views over Karura Forest edge. Service charge and
                council rates available on request; viewing by appointment with our Nairobi team.
              </p>
              <div className="d-block agent-box p-5">
                <div className="img mb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/person_2-min.jpg" alt="Grace Akinyi" className="img-fluid" />
                </div>
                <div className="text">
                  <h3 className="mb-0">Grace Akinyi</h3>
                  <div className="meta mb-3">Listing agent — Nairobi</div>
                  <p>
                    Based on Riverside Drive; schedules evening and Saturday viewings for working clients. Fluent in
                    English and Kiswahili.
                  </p>
                  <ul className="list-unstyled social dark-hover d-flex">
                    <li className="me-1">
                      <Link href="/contact">
                        <span className="icon-instagram" />
                      </Link>
                    </li>
                    <li className="me-1">
                      <Link href="/contact">
                        <span className="icon-twitter" />
                      </Link>
                    </li>
                    <li className="me-1">
                      <Link href="/contact">
                        <span className="icon-facebook" />
                      </Link>
                    </li>
                    <li className="me-1">
                      <Link href="/contact">
                        <span className="icon-linkedin" />
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
