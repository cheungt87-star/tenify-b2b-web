export const BUSINESS_TYPES = [
  { value: "property_management", label: "Property management company" },
  { value: "real_estate_agency", label: "Real estate agency" },
  { value: "landlord_or_owner", label: "Landlord or owner" },
  { value: "facilities_management", label: "Facilities management company" },
  { value: "other", label: "Other" },
] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number]["value"];

export const BUSINESS_TYPE_OTHER_MAX = 80;

const VALUE_SET = new Set<string>(BUSINESS_TYPES.map((t) => t.value));

export function isBusinessType(value: string): value is BusinessType {
  return VALUE_SET.has(value);
}

export function businessTypeLabel(value: BusinessType): string {
  return BUSINESS_TYPES.find((t) => t.value === value)?.label ?? value;
}

/** Returns an error message, or null when valid. */
export function validateBusinessType(
  type: string,
  otherDescription: string,
): string | null {
  if (!type || !isBusinessType(type)) {
    return "Choose the closest option.";
  }
  if (type === "other") {
    const other = otherDescription.trim();
    if (!other) return "Tell us briefly what your company does.";
    if (other.length > BUSINESS_TYPE_OTHER_MAX) {
      return `Keep it under ${BUSINESS_TYPE_OTHER_MAX} characters.`;
    }
  }
  return null;
}
