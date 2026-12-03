/** Unit types (mirrors the public.unit_type enum). Order here is the order shown in dropdowns. */
export const UNIT_TYPES = [
  { value: "single_room", label: "Single room", short: "Single room" },
  { value: "bedsitter", label: "Bedsitter", short: "Bedsitter" },
  { value: "studio", label: "Studio", short: "Studio" },
  { value: "one_bedroom", label: "1 bedroom", short: "1 BR" },
  { value: "two_bedroom", label: "2 bedroom", short: "2 BR" },
  { value: "three_bedroom", label: "3 bedroom", short: "3 BR" },
  { value: "four_plus_bedroom", label: "4+ bedroom", short: "4+ BR" },
  { value: "shop", label: "Shop / stall", short: "Shop" },
  { value: "office", label: "Office", short: "Office" },
  { value: "other", label: "Other", short: "Other" },
] as const;

export type UnitType = (typeof UNIT_TYPES)[number]["value"];

export const UNIT_TYPE_VALUES = UNIT_TYPES.map((t) => t.value) as readonly UnitType[];

export function isUnitType(value: string): value is UnitType {
  return (UNIT_TYPE_VALUES as readonly string[]).includes(value);
}

export function unitTypeLabel(value: UnitType, form: "label" | "short" = "short") {
  return UNIT_TYPES.find((t) => t.value === value)?.[form] ?? "Other";
}
