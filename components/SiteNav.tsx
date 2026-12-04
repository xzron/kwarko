"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

function setupMobileMenuClone() {
  const siteMobileMenuBody = document.querySelector(".site-mobile-menu-body");
  const jsCloneNavs = document.querySelectorAll(".js-clone-nav");
  if (!siteMobileMenuBody) return () => {};

  siteMobileMenuBody.innerHTML = "";
  jsCloneNavs.forEach((nav) => {
    const navCloned = nav.cloneNode(true) as HTMLElement;
    navCloned.setAttribute("class", "site-nav-wrap");
    siteMobileMenuBody.appendChild(navCloned);
  });

  const t = window.setTimeout(() => {
    const hasChildrens = document
      .querySelector(".site-mobile-menu")
      ?.querySelectorAll(".has-children");
    if (!hasChildrens) return;

    let counter = 0;
    hasChildrens.forEach((hasChild) => {
      const el = hasChild as HTMLElement;
      const refEl = el.querySelector("a");
      if (!refEl) return;

      const newElSpan = document.createElement("span");
      newElSpan.setAttribute("class", "arrow-collapse collapsed");
      el.insertBefore(newElSpan, refEl);

      const arrowCollapse = el.querySelector(".arrow-collapse");
      arrowCollapse?.setAttribute("data-bs-toggle", "collapse");
      arrowCollapse?.setAttribute("data-bs-target", `#collapseItem${counter}`);

      const dropdown = el.querySelector(".dropdown");
      dropdown?.setAttribute("class", "collapse");
      dropdown?.setAttribute("id", `collapseItem${counter}`);

      counter++;
    });
  }, 100);

  return () => {
    window.clearTimeout(t);
    siteMobileMenuBody.innerHTML = "";
  };
}

function setupMenuToggle() {
  const menuToggle = document.querySelectorAll(".js-menu-toggle");
  const handlers: Array<{ el: Element; fn: (e: Event) => void }> = [];

  menuToggle.forEach((mtoggle) => {
    const fn = (e: Event) => {
      e.preventDefault();
      if (document.body.classList.contains("offcanvas-menu")) {
        document.body.classList.remove("offcanvas-menu");
        mtoggle.classList.remove("active");
      } else {
        document.body.classList.add("offcanvas-menu");
        mtoggle.classList.add("active");
      }
    };
    mtoggle.addEventListener("click", fn);
    handlers.push({ el: mtoggle, fn });
  });

  let mtoggleTemp: Element | null = null;
  const outsideClick = (event: MouseEvent) => {
    const specifiedElement = document.querySelector(".site-mobile-menu");
    if (!specifiedElement) return;

    const isClickInside = specifiedElement.contains(event.target as Node);
    let mt = false;
    menuToggle.forEach((mtoggle) => {
      mtoggleTemp = mtoggle;
      mt = mtoggle.contains(event.target as Node);
    });

    if (!isClickInside && !mt && document.body.classList.contains("offcanvas-menu")) {
      document.body.classList.remove("offcanvas-menu");
      mtoggleTemp?.classList.remove("active");
    }
  };

  document.addEventListener("click", outsideClick);

  return () => {
    handlers.forEach(({ el, fn }) => el.removeEventListener("click", fn));
    document.removeEventListener("click", outsideClick);
  };
}

export function SiteNav() {
  const pathname = usePathname();

  useEffect(() => {
    const cleanClone = setupMobileMenuClone();
    const cleanToggle = setupMenuToggle();
    return () => {
      cleanClone();
      cleanToggle();
    };
  }, [pathname]);

  return (
    <>
      <div className="site-mobile-menu site-navbar-target">
        <div className="site-mobile-menu-header">
          <div className="site-mobile-menu-close">
            <span className="icofont-close js-menu-toggle" />
          </div>
        </div>
        <div className="site-mobile-menu-body" />
      </div>

      <nav className="site-nav">
        <div className="container">
          <div className="menu-bg-wrap">
            <div className="site-navigation">
              <Link href="/" className="logo m-0">
                Kwarko
              </Link>

              <ul className="js-clone-nav d-none d-lg-inline-block text-start site-menu">
                <li className={pathname === "/" ? "active" : ""}>
                  <Link href="/">Home</Link>
                </li>
                <li
                  className={`has-children${
                    pathname.startsWith("/properties") || pathname.startsWith("/property") ? " active" : ""
                  }`}
                >
                  <Link href="/properties">Rentals</Link>
                  <ul className="dropdown">
                    <li>
                      <Link href="/properties">All houses</Link>
                    </li>
                    <li>
                      <Link href="/properties?type=single_room">Single rooms</Link>
                    </li>
                    <li>
                      <Link href="/properties?type=bedsitter">Bedsitters</Link>
                    </li>
                    <li>
                      <Link href="/properties?type=studio">Studios</Link>
                    </li>
                    <li>
                      <Link href="/properties?type=one_bedroom">1 bedroom</Link>
                    </li>
                    <li>
                      <Link href="/properties?type=two_bedroom">2 bedroom</Link>
                    </li>
                    <li>
                      <Link href="/signup">List your house</Link>
                    </li>
                  </ul>
                </li>
                <li className={pathname.startsWith("/services") ? "active" : ""}>
                  <Link href="/services">Services</Link>
                </li>
                <li className={pathname.startsWith("/about") ? "active" : ""}>
                  <Link href="/about">About</Link>
                </li>
                <li className={pathname.startsWith("/contact") ? "active" : ""}>
                  <Link href="/contact">Contact Us</Link>
                </li>
                {/* Mobile menu only; desktop shows the button beside the menu */}
                <li className={`d-lg-none${pathname.startsWith("/login") || pathname.startsWith("/signup") ? " active" : ""}`}>
                  <Link href="/login">Sign In</Link>
                </li>
              </ul>

              <Link href="/login" className="btn kw-btn-light kw-nav-cta d-none d-lg-inline-block">
                Sign in
              </Link>

              <a
                href="#"
                className="burger light site-menu-toggle js-menu-toggle d-inline-block d-lg-none"
                data-toggle="collapse"
                data-target="#main-navbar"
                onClick={(e) => e.preventDefault()}
              >
                <span />
              </a>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
