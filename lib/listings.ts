import { unitTypeLabel, type UnitType } from "@/lib/units";

/**
 * Public rental listings: vacant units that a landlord or manager has chosen to advertise.
 *
 * MOCK DATA for now. The shape mirrors the portal tables so this can later be swapped for a
 * Supabase query: unit (unit_type, monthly_rent) + property (name, address → area, city → town)
 * + listing extras (description, photos, deposit, available date, contact).
 */
export type Listing = {
  id: string;
  title: string;
  unitType: UnitType;
  monthlyRent: number;
  deposit: number;
  propertyName: string;
  area: string;
  town: string;
  availableFrom: string | null; // ISO date; null = available now
  description: string;
  amenities: string[];
  images: string[];
  contact: { name: string; phone: string };
};

/** The unit types tenants search for most, in the order shown in filters. */
export const RENTAL_TYPES: UnitType[] = ["single_room", "bedsitter", "studio", "one_bedroom", "two_bedroom"];

export const listings: Listing[] = [
  {
    id: "milimani-court-b4",
    title: "Bright 2 bedroom with balcony",
    unitType: "two_bedroom",
    monthlyRent: 28000,
    deposit: 28000,
    propertyName: "Milimani Court",
    area: "Milimani",
    town: "Nakuru",
    availableFrom: null,
    description:
      "Corner unit on the second floor with a balcony facing the hills. Tiled throughout, fitted kitchen and a master en-suite. Quiet compound with a caretaker on site.",
    amenities: ["Master en-suite", "Borehole water", "Parking", "CCTV & guard", "Backup water tank"],
    images: ["/images/img_1.jpg", "/images/img_2.jpg", "/images/img_3.jpg"],
    contact: { name: "Milimani Court management", phone: "+254723817457" },
  },
  {
    id: "section58-heights-a2",
    title: "1 bedroom near Section 58",
    unitType: "one_bedroom",
    monthlyRent: 16000,
    deposit: 16000,
    propertyName: "Section 58 Heights",
    area: "Section 58",
    town: "Nakuru",
    availableFrom: null,
    description:
      "Spacious one bedroom a short walk from the main road and matatu stage. Separate kitchen, wardrobes in the bedroom and token electricity.",
    amenities: ["Token electricity", "Wardrobes", "Secure gate", "Near matatu stage"],
    images: ["/images/img_4.jpg", "/images/img_5.jpg"],
    contact: { name: "Section 58 Heights management", phone: "+254723817457" },
  },
  {
    id: "lanet-gardens-bs3",
    title: "Bedsitter with separate kitchen area",
    unitType: "bedsitter",
    monthlyRent: 7500,
    deposit: 7500,
    propertyName: "Lanet Gardens",
    area: "Lanet",
    town: "Nakuru",
    availableFrom: "2026-12-15",
    description:
      "Clean bedsitter with a kitchen counter, own bathroom and plenty of natural light. Water included in the rent.",
    amenities: ["Water included", "Own bathroom", "Token electricity", "Secure gate"],
    images: ["/images/img_7.jpg", "/images/img_8.jpg"],
    contact: { name: "Lanet Gardens management", phone: "+254723817457" },
  },
  {
    id: "kilimani-studios-s6",
    title: "Furnished studio off Argwings Kodhek",
    unitType: "studio",
    monthlyRent: 32000,
    deposit: 32000,
    propertyName: "Kilimani Studios",
    area: "Kilimani",
    town: "Nairobi",
    availableFrom: null,
    description:
      "Modern studio with a kitchenette, fibre internet ready and a rooftop terrace. Close to Yaya Centre and the CBD.",
    amenities: ["Furnished", "Lift", "Fibre ready", "Rooftop terrace", "Backup generator"],
    images: ["/images/img_6.jpg", "/images/img_1.jpg"],
    contact: { name: "Kilimani Studios management", phone: "+254723817457" },
  },
  {
    id: "roysambu-court-c12",
    title: "1 bedroom off Thika Road",
    unitType: "one_bedroom",
    monthlyRent: 18000,
    deposit: 18000,
    propertyName: "Roysambu Court",
    area: "Roysambu",
    town: "Nairobi",
    availableFrom: null,
    description:
      "One bedroom on the third floor, a few minutes from TRM and the superhighway. Open-plan kitchen and a small balcony.",
    amenities: ["Balcony", "Borehole water", "Parking", "CCTV & guard"],
    images: ["/images/img_2.jpg", "/images/img_4.jpg"],
    contact: { name: "Roysambu Court management", phone: "+254723817457" },
  },
  {
    id: "umoja-flats-r7",
    title: "Single room, ground floor",
    unitType: "single_room",
    monthlyRent: 5000,
    deposit: 5000,
    propertyName: "Umoja Flats",
    area: "Umoja",
    town: "Nairobi",
    availableFrom: null,
    description:
      "Single room with shared washrooms on each floor. Tiled floor, good security and close to shops and transport.",
    amenities: ["Shared washrooms", "Token electricity", "Secure gate"],
    images: ["/images/img_7.jpg", "/images/img_3.jpg"],
    contact: { name: "Umoja Flats management", phone: "+254723817457" },
  },
  {
    id: "nyali-palms-2b",
    title: "2 bedroom near Nyali beach",
    unitType: "two_bedroom",
    monthlyRent: 45000,
    deposit: 90000,
    propertyName: "Nyali Palms",
    area: "Nyali",
    town: "Mombasa",
    availableFrom: "2027-01-01",
    description:
      "Airy two bedroom with sea breeze, ten minutes' walk to the beach. Both bedrooms en-suite, swimming pool in the compound.",
    amenities: ["Swimming pool", "Both bedrooms en-suite", "Parking", "Backup generator", "Lift"],
    images: ["/images/img_8.jpg", "/images/img_6.jpg", "/images/img_5.jpg"],
    contact: { name: "Nyali Palms management", phone: "+254723817457" },
  },
  {
    id: "bamburi-studios-b1",
    title: "Bedsitter in Bamburi",
    unitType: "bedsitter",
    monthlyRent: 8000,
    deposit: 8000,
    propertyName: "Bamburi Studios",
    area: "Bamburi",
    town: "Mombasa",
    availableFrom: null,
    description: "Bedsitter with its own bathroom and kitchen corner, on a quiet street close to the main road.",
    amenities: ["Own bathroom", "Water included", "Secure gate"],
    images: ["/images/img_3.jpg", "/images/img_7.jpg"],
    contact: { name: "Bamburi Studios management", phone: "+254723817457" },
  },
  {
    id: "milimani-kisumu-s2",
    title: "Studio near Kisumu CBD",
    unitType: "studio",
    monthlyRent: 15000,
    deposit: 15000,
    propertyName: "Lakeview Residences",
    area: "Milimani",
    town: "Kisumu",
    availableFrom: null,
    description: "Neat studio with a kitchenette and fitted wardrobe, walking distance to the CBD and the lake front.",
    amenities: ["Kitchenette", "Wardrobe", "Parking", "CCTV & guard"],
    images: ["/images/img_4.jpg", "/images/img_2.jpg"],
    contact: { name: "Lakeview Residences management", phone: "+254723817457" },
  },
  {
    id: "kapsoya-homes-r3",
    title: "Single room in Kapsoya",
    unitType: "single_room",
    monthlyRent: 4500,
    deposit: 4500,
    propertyName: "Kapsoya Homes",
    area: "Kapsoya",
    town: "Eldoret",
    availableFrom: null,
    description: "Affordable single room close to the university shuttle route. Water included.",
    amenities: ["Water included", "Shared washrooms", "Secure gate"],
    images: ["/images/img_5.jpg", "/images/img_8.jpg"],
    contact: { name: "Kapsoya Homes management", phone: "+254723817457" },
  },
];

const kes = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 });

export function formatRent(amount: number) {
  return `KSh ${kes.format(amount)}`;
}

export function listingTypeLabel(listing: Listing) {
  return unitTypeLabel(listing.unitType, "label");
}

export function availabilityLabel(listing: Listing) {
  if (!listing.availableFrom) return "Available now";
  const date = new Date(`${listing.availableFrom}T00:00:00`);
  return `From ${date.toLocaleDateString("en-KE", { day: "numeric", month: "short" })}`;
}

/** Towns that have listings, alphabetically. */
export const towns = [...new Set(listings.map((l) => l.town))].sort();

export type ListingFilters = { q?: string; town?: string; type?: string; max?: string };

/** Filters listings by free-text area (estate, town or property name), town, unit type and max rent. */
export function filterListings(filters: ListingFilters) {
  const q = filters.q?.trim().toLowerCase();
  const max = Number(filters.max);
  return listings.filter(
    (l) =>
      (!q || [l.area, l.town, l.propertyName, l.title].some((s) => s.toLowerCase().includes(q))) &&
      (!filters.town || l.town === filters.town) &&
      (!filters.type || l.unitType === filters.type) &&
      (!max || l.monthlyRent <= max),
  );
}

export function getListing(id: string | undefined) {
  return listings.find((l) => l.id === id) ?? null;
}
