import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach Kwarko in Nairobi for viewings, valuations, and partnership enquiries across Kenya.",
};

export default function ContactPage() {
  return (
    <>
      <div className="hero page-inner overlay" style={{ backgroundImage: "url('/images/hero_bg_1.jpg')" }}>
        <div className="container">
          <div className="row justify-content-center align-items-center">
            <div className="col-lg-9 text-center mt-5">
              <h1 className="heading" data-aos="fade-up">
                Contact Us
              </h1>
              <nav aria-label="breadcrumb" data-aos="fade-up" data-aos-delay="200">
                <ol className="breadcrumb text-center justify-content-center">
                  <li className="breadcrumb-item">
                    <Link href="/">Home</Link>
                  </li>
                  <li className="breadcrumb-item active text-white-50" aria-current="page">
                    Contact
                  </li>
                </ol>
              </nav>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="row">
            <div className="col-lg-4 mb-5 mb-lg-0" data-aos="fade-up" data-aos-delay="100">
              <div className="contact-info">
                <div className="address mt-2">
                  <i className="icon-room" />
                  <h4 className="mb-2">Location:</h4>
                  <p>
                    International House, Mama Ngina Street
                    <br />
                    Nairobi, Kenya
                  </p>
                </div>
                <div className="open-hours mt-4">
                  <i className="icon-clock-o" />
                  <h4 className="mb-2">Open Hours:</h4>
                  <p>
                    Monday–Saturday:
                    <br />
                    8:30 AM – 6:00 PM (EAT)
                  </p>
                </div>
                <div className="email mt-4">
                  <i className="icon-envelope" />
                  <h4 className="mb-2">Email:</h4>
                  <p>
                    <a href="mailto:kwarkohomes@gmail.com">kwarkohomes@gmail.com</a>
                  </p>
                </div>
                <div className="phone mt-4">
                  <i className="icon-phone" />
                  <h4 className="mb-2">Call:</h4>
                  <p>
                    <a href="tel:+254720390238">+254 720 390 238</a>
                  </p>
                </div>
              </div>
            </div>
            <div className="col-lg-8" data-aos="fade-up" data-aos-delay="200">
              <form action="#">
                <div className="row">
                  <div className="col-6 mb-3">
                    <input type="text" className="form-control" placeholder="Your Name" />
                  </div>
                  <div className="col-6 mb-3">
                    <input type="email" className="form-control" placeholder="Your Email" />
                  </div>
                  <div className="col-12 mb-3">
                    <input type="text" className="form-control" placeholder="Subject" />
                  </div>
                  <div className="col-12 mb-3">
                    <textarea name="message" cols={30} rows={7} className="form-control" placeholder="Message" />
                  </div>
                  <div className="col-12">
                    <input type="submit" value="Send Message" className="btn btn-primary" />
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
