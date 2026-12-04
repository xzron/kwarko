import Link from "next/link";
import { FaXTwitter, FaFacebookF, FaLinkedinIn, FaInstagram } from "react-icons/fa6";
import { MdLocationOn, MdPhone, MdEmail } from "react-icons/md";

export function SiteFooter() {
  return (
    <div className="site-footer">
      <div className="container">
        <div className="row">

          {/* Contact */}
          <div className="col-lg-4">
            <div className="widget">
              <h3>Contact</h3>
              <ul className="list-unstyled links">
                <li className="d-flex align-items-start gap-2">
                  <MdLocationOn className="flex-shrink-0 mt-1" />
                  <address className="mb-0">2nd Floor, International House, Mama Ngina Street, Nairobi</address>
                </li>
                <li className="d-flex align-items-center gap-2">
                  <MdPhone className="flex-shrink-0" />
                  <a href="tel:+254706000890" className="text-decoration-none">+254 706 000 890</a>
                </li>
                <li className="d-flex align-items-center gap-2">
                  <MdEmail className="flex-shrink-0" />
                  <a href="mailto:info@kwarko.com" className="text-decoration-none">info@kwarko.com</a>
                </li>
              </ul>
            </div>
          </div>

          {/* Explore */}
          <div className="col-lg-4">
            <div className="widget">
              <h3>Explore</h3>
              <ul className="list-unstyled float-start links">
                <li><Link href="/about" className="text-decoration-none">About</Link></li>
                <li><Link href="/services" className="text-decoration-none">Services</Link></li>
                <li><Link href="/properties" className="text-decoration-none">Properties</Link></li>
                <li><Link href="/contact" className="text-decoration-none">Contact</Link></li>
              </ul>
              <ul className="list-unstyled float-start links">
                <li><Link href="/login" className="text-decoration-none">Sign in</Link></li>
                <li><Link href="/signup" className="text-decoration-none">Create account</Link></li>
                <li><Link href="/contact" className="text-decoration-none">Partner enquiries</Link></li>
              </ul>
            </div>
          </div>

          {/* Links + Social */}
          <div className="col-lg-4">
            <div className="widget">
              <h3>Links</h3>
              <ul className="list-unstyled links">
                <li><Link href="/properties" className="text-decoration-none">Latest listings</Link></li>
                <li><Link href="/about" className="text-decoration-none">About Kwarko</Link></li>
                <li><Link href="/contact" className="text-decoration-none">Contact us</Link></li>
              </ul>
              <div className="d-flex gap-2 mt-3">
                <a href="https://twitter.com" className="text-decoration-none" aria-label="X / Twitter">
                  <FaXTwitter size={18} />
                </a>
                <a href="https://facebook.com" className="text-decoration-none" aria-label="Facebook">
                  <FaFacebookF size={18} />
                </a>
              
                <a href="https://instagram.com" className="text-decoration-none" aria-label="Instagram">
                  <FaInstagram size={18} />
                </a>
              </div>
            </div>
          </div>

        </div>

        <div className="row kw-footer-bottom">
          <div className="col-12 text-center">
            <p>
              Copyright &copy; {new Date().getFullYear()} Kwarko. All Rights Reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}