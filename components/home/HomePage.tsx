import Link from "next/link";
import { featuredListings } from "@/lib/listings";
import { HeroSliderInit } from "@/components/sliders/HeroSliderInit";
import { PropertySliderInit } from "@/components/sliders/PropertySliderInit";
import { TestimonialSliderInit } from "@/components/sliders/TestimonialSliderInit";

export function HomePage() {
  return (
    <>
      <div className="hero">
        <div className="hero-slide">
          <div className="img overlay" style={{ backgroundImage: "url('/images/hero_bg_3.jpg')" }} />
          <div className="img overlay" style={{ backgroundImage: "url('/images/hero_bg_2.jpg')" }} />
          <div className="img overlay" style={{ backgroundImage: "url('/images/hero_bg_1.jpg')" }} />
        </div>
        <HeroSliderInit />

        <div className="container">
          <div className="row justify-content-center align-items-center">
            <div className="col-lg-9 text-center">
              <h1 className="heading" data-aos="fade-up">
                Easiest way to find your dream home
              </h1>
              <form
                action="/properties"
                className="narrow-w form-search d-flex align-items-stretch mb-3"
                data-aos="fade-up"
                data-aos-delay="200"
              >
                <input
                  type="text"
                  name="q"
                  className="form-control px-4"
                  placeholder="Your city or estate, e.g. Westlands, Nairobi"
                />
                <button type="submit" className="btn btn-primary">
                  Search
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="row mb-5 align-items-center">
            <div className="col-lg-6">
              <h2 className="font-weight-bold text-primary heading">Popular Properties</h2>
            </div>
            <div className="col-lg-6 text-lg-end">
              <p>
                <Link href="/properties" className="btn btn-primary text-white py-3 px-4">
                  View all properties
                </Link>
              </p>
            </div>
          </div>
          <div className="row">
            <div className="col-12">
              <div className="property-slider-wrap">
                <div className="property-slider">
                  {featuredListings.map((p) => (
                    <div className="property-item" key={p.title}>
                      <Link href="/property" className="img">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.image} alt="" className="img-fluid" />
                      </Link>
                      <div className="property-content">
                        <div className="price mb-2">
                          <span>{p.price}</span>
                        </div>
                        <div>
                          <span className="d-block mb-2 text-black-50">{p.title}</span>
                          <span className="city d-block mb-3">{p.city}</span>
                          <div className="specs d-flex mb-4">
                            <span className="d-block d-flex align-items-center me-3">
                              <span className="icon-bed me-2" />
                              <span className="caption">2 beds</span>
                            </span>
                            <span className="d-block d-flex align-items-center">
                              <span className="icon-bath me-2" />
                              <span className="caption">2 baths</span>
                            </span>
                          </div>
                          <Link href="/property" className="btn btn-primary py-2 px-3">
                            See details
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <PropertySliderInit />
                <div id="property-nav" className="controls" tabIndex={0} aria-label="Carousel Navigation">
                  <span className="prev" data-controls="prev" aria-controls="property" tabIndex={-1}>
                    Prev
                  </span>
                  <span className="next" data-controls="next" aria-controls="property" tabIndex={-1}>
                    Next
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="features-1">
        <div className="container">
          <div className="row">
            <div className="col-6 col-lg-3" data-aos="fade-up" data-aos-delay="300">
              <div className="box-feature">
                <span className="flaticon-house" />
                <h3 className="mb-3">Our Properties</h3>
                <p>
                  Browse verified apartments, maisonettes, and townhouses in Nairobi, Mombasa, Kisumu, and other major
                  towns — with clear pricing and title guidance.
                </p>
                <p>
                  <Link href="/properties" className="learn-more">
                    View listings
                  </Link>
                </p>
              </div>
            </div>
            <div className="col-6 col-lg-3" data-aos="fade-up" data-aos-delay="500">
              <div className="box-feature">
                <span className="flaticon-building" />
                <h3 className="mb-3">Property for Sale</h3>
                <p>
                  From off-plan developments to resale homes, we connect serious buyers with sellers across Kenya and
                  help you understand stamp duty and legal checks.
                </p>
                <p>
                  <Link href="/contact" className="learn-more">
                    Talk to sales
                  </Link>
                </p>
              </div>
            </div>
            <div className="col-6 col-lg-3" data-aos="fade-up" data-aos-delay="400">
              <div className="box-feature">
                <span className="flaticon-house-3" />
                <h3 className="mb-3">Real Estate Agent</h3>
                <p>
                  Work with registered agents who know neighbourhood pricing, schools, and commute times — whether you
                  are in Karen, Runda, Nyali, or Milimani.
                </p>
                <p>
                  <Link href="/contact" className="learn-more">
                    Meet the team
                  </Link>
                </p>
              </div>
            </div>
            <div className="col-6 col-lg-3" data-aos="fade-up" data-aos-delay="600">
              <div className="box-feature">
                <span className="flaticon-house-1" />
                <h3 className="mb-3">House for Sale</h3>
                <p>
                  Stand-alone homes, bungalows, and gated-community units in growing satellite towns like Kitengela,
                  Thika, and Ruiru — ideal for families upsizing from rental.
                </p>
                <p>
                  <Link href="/properties" className="learn-more">
                    See houses
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <div className="section sec-testimonials">
        <div className="container">
          <div className="row mb-5 align-items-center">
            <div className="col-md-6">
              <h2 className="font-weight-bold heading text-primary mb-4 mb-md-0">What clients say</h2>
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
                  {/* Testimonial User Icon */}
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
                  <h3 className="h5 text-primary mb-4">Wanjiku Muthoni</h3>
                  <blockquote>
                    <p>
                      &ldquo;We bought our first apartment in Kilimani through Kwarko. Viewings were punctual, paperwork
                      was explained clearly, and we felt supported from offer to handover.&rdquo;
                    </p>
                  </blockquote>
                  <p className="text-black-50">Teacher, Nairobi</p>
                </div>
              </div>
              <div className="item">
                <div className="testimonial">
                  {/* Testimonial User Icon */}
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
                  <h3 className="h5 text-primary mb-4">David Ochieng</h3>
                  <blockquote>
                    <p>
                      &ldquo;I relocated from Kisumu to Westlands for work. Kwarko shortlisted realistic options within
                      my budget and negotiated professionally with the landlord.&rdquo;
                    </p>
                  </blockquote>
                  <p className="text-black-50">Engineer, Kisumu</p>
                </div>
              </div>
              <div className="item">
                <div className="testimonial">
                  {/* Testimonial User Icon */}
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
                  <h3 className="h5 text-primary mb-4">Amina Hassan</h3>
                  <blockquote>
                    <p>
                      &ldquo;Selling our family home in Mombasa felt daunting. The team handled photos, listings, and
                      buyer visits — we closed in under two months.&rdquo;
                    </p>
                  </blockquote>
                  <p className="text-black-50">Small business owner</p>
                </div>
              </div>
              <div className="item">
                <div className="testimonial">
                  {/* Testimonial User Icon */}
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
                  <h3 className="h5 text-primary mb-4">Peter Kipchoge</h3>
                  <blockquote>
                    <p>
                      &ldquo;Clear communication and local market knowledge. They helped us compare plots in Naivasha
                      and Nakuru before we settled on the right one for our build.&rdquo;
                    </p>
                  </blockquote>
                  <p className="text-black-50">Farmer &amp; investor, Nakuru County</p>
                </div>
              </div>
            </div>
            <TestimonialSliderInit />
          </div>
        </div>
      </div>

      <div className="section section-4 bg-light">
        <div className="container">
          <div className="row justify-content-center text-center mb-5">
            <div className="col-lg-5">
              <h2 className="font-weight-bold heading text-primary mb-4">Let&apos;s find a home that&apos;s perfect for you</h2>
              <p className="text-black-50">
                From starter flats in Eastlands to family homes on Thika Road and coastal villas, we focus on realistic
                budgets in Kenyan shillings and transparent timelines.
              </p>
            </div>
          </div>
          <div className="row justify-content-between mb-5">
            <div className="col-lg-7 mb-5 mb-lg-0 order-lg-2">
              <div className="img-about dots">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/hero_bg_3.jpg" alt="" className="img-fluid" />
              </div>
            </div>
            <div className="col-lg-4">
              <div className="d-flex feature-h">
                <span className="wrap-icon me-3">
                  <span className="icon-home2" />
                </span>
                <div className="feature-text">
                  <h3 className="heading">Nationwide reach</h3>
                  <p className="text-black-50">
                    Active listings and partner agents in Nairobi, Kiambu, Nakuru, Eldoret, Mombasa, and Kisumu — with
                    more counties coming online each quarter.
                  </p>
                </div>
              </div>
              <div className="d-flex feature-h">
                <span className="wrap-icon me-3">
                  <span className="icon-person" />
                </span>
                <div className="feature-text">
                  <h3 className="heading">Trusted agents</h3>
                  <p className="text-black-50">
                    Our team combines years of Kenyan market experience with up-to-date comparables so you price, bid,
                    and negotiate with confidence.
                  </p>
                </div>
              </div>
              <div className="d-flex feature-h">
                <span className="wrap-icon me-3">
                  <span className="icon-security" />
                </span>
                <div className="feature-text">
                  <h3 className="heading">Due diligence</h3>
                  <p className="text-black-50">
                    We encourage searches at the Ministry of Lands and work with reputable advocates so you understand
                    encumbrances before you commit.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="row section-counter mt-5">
            <div className="col-6 col-sm-6 col-md-6 col-lg-3" data-aos="fade-up" data-aos-delay="300">
              <div className="counter-wrap mb-5 mb-lg-0">
                <span className="number">
                  <span className="countup text-primary">186</span>
                </span>
                <span className="caption text-black-50">Active listings</span>
              </div>
            </div>
            <div className="col-6 col-sm-6 col-md-6 col-lg-3" data-aos="fade-up" data-aos-delay="400">
              <div className="counter-wrap mb-5 mb-lg-0">
                <span className="number">
                  <span className="countup text-primary">107</span>
                </span>
                <span className="caption text-black-50">Homes for sale</span>
              </div>
            </div>
            <div className="col-6 col-sm-6 col-md-6 col-lg-3" data-aos="fade-up" data-aos-delay="500">
              <div className="counter-wrap mb-5 mb-lg-0">
                <span className="number">
                  <span className="countup text-primary">56</span>
                </span>
                <span className="caption text-black-50">To let countrywide</span>
              </div>
            </div>
            <div className="col-6 col-sm-6 col-md-6 col-lg-3" data-aos="fade-up" data-aos-delay="600">
              <div className="counter-wrap mb-5 mb-lg-0">
                <span className="number">
                  <span className="countup text-primary">32</span>
                </span>
                <span className="caption text-black-50">Licensed agents</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="row justify-content-center footer-cta" data-aos="fade-up">
          <div className="col-lg-7 mx-auto text-center">
            <h2 className="mb-4">Join our growing network of Kenyan property agents</h2>
            <p>
              <Link href="/contact" className="btn btn-primary text-white py-3 px-4">
                Partner with Kwarko
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Agents Section */}
      <div className="section section-5 bg-light">
        <div className="container">
          <div className="row justify-content-center text-center mb-5">
            <div className="col-lg-6 mb-5">
              <h2 className="font-weight-bold heading text-primary mb-4">Our Agents</h2>
              <p className="text-black-50">
                Meet agents based in Nairobi and Mombasa who know local pricing, schools, and commute patterns across
                Kenya.
              </p>
            </div>
          </div>
          <div className="row">
            <div className="col-sm-6 col-md-6 col-lg-4 mb-5 mb-lg-0">
              <div className="h-100 person text-center p-4">
                <div className="d-flex align-items-center justify-content-center bg-light rounded-circle mx-auto mb-4" style={{ width: '120px', height: '120px', color: '#6c757d' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" fill="currentColor" className="bi bi-person-fill" viewBox="0 0 16 16">
                    <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>
                  </svg>
                </div>
                <div className="person-contents">
                  <h2 className="mb-0">
                    <Link href="/contact">James Kariuki</Link>
                  </h2>
                  <span className="meta d-block mb-3 text-muted">Nairobi sales lead</span>
                  <p>
                    Focuses on Kilimani, Lavington, and Karen. Helps first-time buyers understand mortgage options with
                    local banks.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-md-6 col-lg-4 mb-5 mb-lg-0">
              <div className="h-100 person text-center p-4">
                <div className="d-flex align-items-center justify-content-center bg-light rounded-circle mx-auto mb-4" style={{ width: '120px', height: '120px', color: '#6c757d' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" fill="currentColor" className="bi bi-person-fill" viewBox="0 0 16 16">
                    <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>
                  </svg>
                </div>
                <div className="person-contents">
                  <h2 className="mb-0">
                    <Link href="/contact">Grace Akinyi</Link>
                  </h2>
                  <span className="meta d-block mb-3 text-muted">Coastal &amp; rental specialist</span>
                  <p>
                    Nyali, diani, and Old Town Mombasa lettings. Supports expats and local firms with furnished and
                    unfurnished stock.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-md-6 col-lg-4 mb-5 mb-lg-0">
              <div className="h-100 person text-center p-4">
                <div className="d-flex align-items-center justify-content-center bg-light rounded-circle mx-auto mb-4" style={{ width: '120px', height: '120px', color: '#6c757d' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" fill="currentColor" className="bi bi-person-fill" viewBox="0 0 16 16">
                    <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>
                  </svg>
                </div>
                <div className="person-contents">
                  <h2 className="mb-0">
                    <Link href="/contact">Brian Otieno</Link>
                  </h2>
                  <span className="meta d-block mb-3 text-muted">Western Kenya &amp; plots</span>
                  <p>
                    Land and housing around Kisumu, Kakamega, and the lakeshore. Experienced with agricultural conversions
                    and peri-urban growth corridors.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}