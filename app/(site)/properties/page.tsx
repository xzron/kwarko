import type { Metadata } from "next";
import Link from "next/link";
import { featuredListings } from "@/lib/listings";

export const metadata: Metadata = {
  title: "Properties",
  description: "Browse homes, apartments, and land for sale and to let across Kenya on Kwarko.",
};

export default function PropertiesPage() {
  const grid = [...featuredListings, ...featuredListings.slice(0, 1)];
  return (
    <>
      <div className="hero page-inner overlay" style={{ backgroundImage: "url('/images/hero_bg_1.jpg')" }}>
        <div className="container">
          <div className="row justify-content-center align-items-center">
            <div className="col-lg-9 text-center mt-5">
              <h1 className="heading" data-aos="fade-up">
                Properties
              </h1>
              <nav aria-label="breadcrumb" data-aos="fade-up" data-aos-delay="200">
                <ol className="breadcrumb text-center justify-content-center">
                  <li className="breadcrumb-item">
                    <Link href="/">Home</Link>
                  </li>
                  <li className="breadcrumb-item active text-white-50" aria-current="page">
                    Properties
                  </li>
                </ol>
              </nav>
            </div>
          </div>
        </div>
      </div>

      <div className="section section-properties">
        <div className="container">
          <div className="row mb-5 align-items-center">
            <div className="col-lg-6 text-center mx-auto">
              <h2 className="font-weight-bold text-primary heading">Featured Properties</h2>
            </div>
          </div>
          <div className="row">
            {grid.map((p, i) => (
              <div className="col-xs-12 col-sm-6 col-md-6 col-lg-4" key={`${p.title}-${i}`}>
                <div className="property-item mb-30">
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
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
