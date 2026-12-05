import { createHmac, timingSafeEqual } from "node:crypto";

/** Short-lived proof that email OTP was verified. Required to create the account. */
export const SIGNUP_PROOF_TTL_MS = 30 * 60 * 1000; // 30 minutes

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function secret(): string {
  const key =
    process.env.SIGNUP_PROOF_SECRET ??
    process.env.SAMPLE_REPORT_SECRET ??
    process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Missing SIGNUP_PROOF_SECRET or SUPABASE_SERVICE_ROLE_KEY");
  return key;
}

function sign(email: string, expiresAt: number): string {
  return createHmac("sha256", secret())
    .update(`signup-proof:${email}:${expiresAt}`)
    .digest("hex");
}

/** Proof format: `expiresAt.sig` (email is bound in the HMAC, not the token string). */
export function createSignupProof(email: string, now = Date.now()): string {
  const normalized = normalizeEmail(email);
  const expiresAt = now + SIGNUP_PROOF_TTL_MS;
  return `${expiresAt}.${sign(normalized, expiresAt)}`;
}

/** Returns the normalized email when valid, otherwise null. */
export function verifySignupProof(
  proof: string | undefined,
  expectedEmail?: string,
  now = Date.now(),
): string | null {
  if (!proof || expectedEmail === undefined) return null;
  const email = normalizeEmail(expectedEmail);
  if (!email) return null;

  const [expRaw, sig] = proof.split(".");
  const expiresAt = Number(expRaw);
  if (!sig || !Number.isFinite(expiresAt) || expiresAt < now) return null;

  const expected = Buffer.from(sign(email, expiresAt));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return null;
  }

  return email;
}
