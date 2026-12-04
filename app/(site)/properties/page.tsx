import type { Metadata } from "next";
import Link from "next/link";
import { LuSearchX } from "react-icons/lu";
import { ListingCard } from "@/components/ListingCard";
import { LoadingSubmit } from "@/components/LoadingSubmit";
import { filterListings, RENTAL_TYPES, towns, type ListingFilters } from "@/lib/listings";
import { unitTypeLabel } from "@/lib/units";

export const metadata: Metadata = {
  title: "Houses to rent",
  description:
    "Vacant single rooms, bedsitters, studios and 1 and 2 bedroom houses to rent across Kenya, listed directly by landlords and property managers on Kwarko.",
};

const MAX_RENT = [5000, 10000, 15000, 20000, 30000, 50000];

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** Same filters as the current URL, with one value changed (used by the unit-type chips). */
function hrefWith(filters: ListingFilters, key: keyof ListingFilters, value: string | undefined) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...filters, [key]: value })) if (v) params.set(k, v);
  const qs = params.toString();
  return qs ? `/properties?${qs}` : "/properties";
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const filters: ListingFilters = { q: one(sp.q), town: one(sp.town), type: one(sp.type), max: one(sp.max) };
  const results = filterListings(filters);
  const filtered = Object.values(filters).some(Boolean);

  return (
    <>
      <section className="kw-page-hero kw-page-hero-center" style={{ backgroundImage: "url('/images/hero_bg_1.jpg')" }}>
        <div className="container text-center">
          <h1 data-aos="fade-up">Houses to rent</h1>
          <nav aria-label="breadcrumb" data-aos="fade-up" data-aos-delay="150">
            <ol className="kw-breadcrumb">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Houses to rent</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="kw-section-sm">
        <div className="container">
          <form action="/properties" className="kw-filters" role="search">
            <div className="kw-filter kw-filter-grow">
              <label htmlFor="f-q">Area or estate</label>
              <input id="f-q" name="q" defaultValue={filters.q ?? ""} placeholder="e.g. Milimani, Roysambu" />
            </div>
            <div className="kw-filter">
              <label htmlFor="f-town">Town</label>
              <select id="f-town" name="town" defaultValue={filters.town ?? ""}>
                <option value="">Any town</option>
                {towns.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="kw-filter">
              <label htmlFor="f-type">House type</label>
              <select id="f-type" name="type" defaultValue={filters.type ?? ""}>
                <option value="">Any type</option>
                {RENTAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {unitTypeLabel(t, "label")}
                  </option>
                ))}
              </select>
            </div>
            <div className="kw-filter">
              <label htmlFor="f-max">Max rent</label>
              <select id="f-max" name="max" defaultValue={filters.max ?? ""}>
                <option value="">Any rent</option>
                {MAX_RENT.map((m) => (
                  <option key={m} value={m}>
                    KSh {m.toLocaleString("en-KE")}
                  </option>
                ))}
              </select>
            </div>
            <LoadingSubmit loadingText="Searching…">Search</LoadingSubmit>
          </form>

          <div className="kw-chips" aria-label="House type">
            <Link href={hrefWith(filters, "type", undefined)} className={!filters.type ? "active" : ""}>
              All
            </Link>
            {RENTAL_TYPES.map((t) => (
              <Link key={t} href={hrefWith(filters, "type", t)} className={filters.type === t ? "active" : ""}>
                {unitTypeLabel(t, "label")}
              </Link>
            ))}
          </div>

          <p className="kw-results-count">
            {results.length} {results.length === 1 ? "house" : "houses"} available
            {filtered && (
              <>
                {" · "}
                <Link href="/properties">Clear filters</Link>
              </>
            )}
          </p>

          {results.length === 0 ? (
            <div className="kw-empty">
              <LuSearchX size={36} aria-hidden />
              <h3>No vacant houses match</h3>
              <p>Try another area or a higher rent. New houses are listed as soon as they fall vacant.</p>
              <Link href="/properties" className="btn kw-btn-outline">
                See all houses
              </Link>
            </div>
          ) : (
            <div className="row g-4">
              {results.map((l) => (
                <div className="col-md-6 col-lg-4" key={l.id}>
                  <ListingCard listing={l} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="kw-section-sm pt-0">
        <div className="container">
          <div className="kw-cta">
            <div>
              <span className="kw-eyebrow">Landlords</span>
              <h2 className="kw-title">Have a vacant house?</h2>
              <p className="kw-lead mb-0">
                List it from your Kwarko portal in a minute. It comes off this page as soon as a tenant moves in.
              </p>
            </div>
            <div className="kw-cta-actions">
              <Link href="/signup" className="btn btn-primary">
                List your house
              </Link>
              <Link href="/login" className="btn kw-btn-outline">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
