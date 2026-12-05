export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const COMPANY_NAME_MAX = 120;
export const JOB_TITLE_MAX = 80;
export const PHONE_MAX = 40;
export const NAME_MAX = 60;
export function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const cleaned = fullName.trim().replace(/\s+/g, " ");
  const firstName = cleaned.split(" ")[0] ?? "";
  const lastName = cleaned.slice(firstName.length).trim();
  return { firstName, lastName: lastName || firstName };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
