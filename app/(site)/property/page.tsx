import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LuCalendarDays, LuCircleCheck, LuDoorOpen, LuMapPin, LuPhone, LuWallet } from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import { ListingCard } from "@/components/ListingCard";
import { availabilityLabel, formatRent, getListing, listings, listingTypeLabel } from "@/lib/listings";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function listingFrom(searchParams: Props["searchParams"]) {
  const { id } = await searchParams;
  return getListing(Array.isArray(id) ? id[0] : id);
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const listing = await listingFrom(searchParams);
  if (!listing) return { title: "House not found" };
  return {
    title: `${listing.title} — ${listing.area}, ${listing.town}`,
    description: `${listingTypeLabel(listing)} to rent in ${listing.area}, ${listing.town} for ${formatRent(listing.monthlyRent)} a month.`,
  };
}

export default async function PropertyPage({ searchParams }: Props) {
  const listing = await listingFrom(searchParams);
  if (!listing) notFound();

  const nearby = listings.filter((l) => l.id !== listing.id && l.town === listing.town).slice(0, 3);
  const phoneDigits = listing.contact.phone.replace(/\D/g, "");
  const message = encodeURIComponent(
    `Hi, I saw ${listing.title} (${listing.propertyName}, ${listing.area}) on Kwarko. Is it still available? I'd like to book a viewing.`,
  );
  const [main, ...rest] = listing.images;

  return (
    <>
      <section className="kw-page-hero kw-page-hero-center" style={{ backgroundImage: `url('${main}')` }}>
        <div className="container text-center">
          <h1 data-aos="fade-up">{listing.title}</h1>
          <nav aria-label="breadcrumb" data-aos="fade-up" data-aos-delay="150">
            <ol className="kw-breadcrumb">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/properties">Houses to rent</Link>
              </li>
              <li>
                <Link href={`/properties?town=${encodeURIComponent(listing.town)}`}>{listing.town}</Link>
              </li>
              <li aria-current="page">{listing.area}</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="kw-section-sm">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-7">
              <div className={`kw-gallery${rest.length ? "" : " kw-gallery-single"}`}>
                {listing.images.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src + i} src={src} alt={`${listing.title}, photo ${i + 1}`} loading={i ? "lazy" : undefined} />
                ))}
              </div>

              <h2 className="kw-title mt-5 mb-2">{listing.propertyName}</h2>
              <p className="kw-listing-where">
                <LuMapPin aria-hidden /> {listing.area}, {listing.town}
              </p>
              <p className="kw-lead">{listing.description}</p>

              {listing.amenities.length > 0 && (
                <>
                  <h3 className="h5 mt-4">What&apos;s included</h3>
                  <ul className="kw-checks kw-checks-grid">
                    {listing.amenities.map((a) => (
                      <li key={a}>
                        <LuCircleCheck size={20} aria-hidden /> {a}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <div className="col-lg-5">
              <aside className="kw-rent-card">
                <div className="kw-card-price">
                  {formatRent(listing.monthlyRent)} <span className="kw-card-per">/ month</span>
                </div>
                <ul className="kw-rent-facts">
                  <li>
                    <LuDoorOpen aria-hidden />
                    <span>House type</span>
                    <strong>{listingTypeLabel(listing)}</strong>
                  </li>
                  <li>
                    <LuWallet aria-hidden />
                    <span>Deposit</span>
                    <strong>{listing.deposit ? formatRent(listing.deposit) : "None"}</strong>
                  </li>
                  <li>
                    <LuCalendarDays aria-hidden />
                    <span>Move in</span>
                    <strong>{availabilityLabel(listing)}</strong>
                  </li>
                </ul>
                <p className="kw-rent-by">Listed by {listing.contact.name}</p>
                <div className="d-grid gap-2">
                  <a href={`https://wa.me/${phoneDigits}?text=${message}`} className="btn btn-primary" target="_blank" rel="noopener noreferrer">
                    <FaWhatsapp className="me-2" aria-hidden />
                    Ask on WhatsApp
                  </a>
                  <a href={`tel:${listing.contact.phone}`} className="btn kw-btn-outline">
                    <LuPhone className="me-2" aria-hidden />
                    Call to book a viewing
                  </a>
                </div>
                <p className="kw-rent-note">
                  Never pay a deposit before viewing the house and meeting the landlord or caretaker.
                </p>
              </aside>
            </div>
          </div>
        </div>
      </section>

      {nearby.length > 0 && (
        <section className="kw-section-sm kw-sand">
          <div className="container">
            <h2 className="kw-title mb-4">More houses in {listing.town}</h2>
            <div className="row g-4">
              {nearby.map((l) => (
                <div className="col-md-6 col-lg-4" key={l.id}>
                  <ListingCard listing={l} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
