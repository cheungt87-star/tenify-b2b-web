import { isFreeMailDomain } from "@/lib/free-mail";
import { normalizeEmail } from "@/lib/validation";

/** Exact domain after @, lowercased. Empty if malformed. */
export function emailDomain(email: string): string {
  const normalized = normalizeEmail(email);
  const at = normalized.lastIndexOf("@");
  if (at < 0) return "";
  return normalized.slice(at + 1);
}

/** Exact match only (case-insensitive). No suffix / subdomain matching. */
export function domainMatches(email: string, allowedDomain: string | null): boolean {
  if (!allowedDomain) return true;
  const actual = emailDomain(email);
  if (!actual) return false;
  return actual === allowedDomain.trim().toLowerCase();
}

/**
 * Domain to persist at company signup.
 * Free-mail → null (no domain lock). Otherwise the verified email domain.
 */
export function allowedDomainForSignupEmail(email: string): string | null {
  if (isFreeMailDomain(email)) return null;
  const domain = emailDomain(email);
  return domain || null;
}
