/**
 * Normalises a Kenyan mobile number to E.164 (+2547XXXXXXXX / +2541XXXXXXXX), the format
 * M-Pesa and SMS APIs expect. Accepts 07…, 01…, 7…, 2547…, +254 7… with spaces or dashes.
 * Returns null when it isn't a valid Kenyan mobile number.
 */
export function normalizeKenyanPhone(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, "").replace(/^\+/, "");
  const local = digits.startsWith("254") ? digits.slice(3) : digits.startsWith("0") ? digits.slice(1) : digits;
  return /^[17]\d{8}$/.test(local) ? `+254${local}` : null;
}

/** +254712345678 → 0712 345 678 (how people write numbers locally). */
export function formatKenyanPhone(e164: string | null | undefined): string {
  if (!e164) return "";
  const m = e164.match(/^\+254(\d{3})(\d{3})(\d{3})$/);
  return m ? `0${m[1]} ${m[2]} ${m[3]}` : e164;
}
