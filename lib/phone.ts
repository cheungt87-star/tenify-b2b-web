/** Dialling codes offered on B2B signup (GCC + common markets). */
export const DIAL_CODES = [
  { value: "+971", label: "🇦🇪 +971" },
  { value: "+966", label: "🇸🇦 +966" },
  { value: "+974", label: "🇶🇦 +974" },
  { value: "+968", label: "🇴🇲 +968" },
  { value: "+965", label: "🇰🇼 +965" },
  { value: "+973", label: "🇧🇭 +973" },
  { value: "+44", label: "🇬🇧 +44" },
  { value: "+1", label: "🇺🇸 +1" },
  { value: "+91", label: "🇮🇳 +91" },
  { value: "+92", label: "🇵🇰 +92" },
  { value: "+63", label: "🇵🇭 +63" },
  { value: "+20", label: "🇪🇬 +20" },
  { value: "+962", label: "🇯🇴 +962" },
  { value: "+961", label: "🇱🇧 +961" },
] as const;

export const DEFAULT_DIAL_CODE = "+971";

const DIAL_SET = new Set<string>(DIAL_CODES.map((d) => d.value));

/** Strip spaces, dashes, parentheses; drop leading zeros from the national number. */
export function normalizeNationalNumber(raw: string): string {
  return String(raw ?? "")
    .replace(/[\s\-()]/g, "")
    .replace(/^0+/, "");
}

export function isValidNationalNumber(national: string): boolean {
  return /^\d{6,12}$/.test(national);
}

export function isKnownDialCode(dial: string): boolean {
  return DIAL_SET.has(dial);
}

/**
 * Build E.164 from dial code + national input.
 * Returns null when dial is unknown or national digits are not 6–12.
 */
export function toE164(dialCode: string, nationalRaw: string): string | null {
  const dial = String(dialCode ?? "").trim();
  if (!isKnownDialCode(dial)) return null;
  const national = normalizeNationalNumber(nationalRaw);
  if (!isValidNationalNumber(national)) return null;
  return `${dial}${national}`;
}
