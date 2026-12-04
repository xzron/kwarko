import Link from "next/link";
import { LuCalendarDays, LuDoorOpen, LuMapPin } from "react-icons/lu";
import { availabilityLabel, formatRent, listingTypeLabel, type Listing } from "@/lib/listings";

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link href={`/property?id=${listing.id}`} className="kw-card">
      <div className="kw-card-img">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={listing.images[0]} alt={listing.title} loading="lazy" />
      </div>
      <div className="kw-card-body">
        <div className="kw-card-price">
          {formatRent(listing.monthlyRent)} <span className="kw-card-per">/ month</span>
        </div>
        <div className="kw-card-title">{listing.title}</div>
        <div className="kw-card-city">
          <LuMapPin className="me-1" aria-hidden />
          {listing.area}, {listing.town}
        </div>
        <div className="kw-card-specs">
          <span>
            <LuDoorOpen aria-hidden /> {listingTypeLabel(listing)}
          </span>
          <span>
            <LuCalendarDays aria-hidden /> {availabilityLabel(listing)}
          </span>
        </div>
      </div>
    </Link>
  );
}
