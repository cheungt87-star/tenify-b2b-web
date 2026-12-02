import { createHmac, timingSafeEqual } from "node:crypto";

/** Cookie set after a sample-report request succeeds. Lets the PDF download without a second form. */
export const SAMPLE_COOKIE = "tenify_sample";
export const SAMPLE_COOKIE_MAX_AGE = 60 * 60 * 24; // 24 hours

function secret(): string {
  const key = process.env.SAMPLE_REPORT_SECRET ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Missing SAMPLE_REPORT_SECRET or SUPABASE_SERVICE_ROLE_KEY");
  return key;
}

function sign(expiresAt: number): string {
  return createHmac("sha256", secret()).update(`sample:${expiresAt}`).digest("hex");
}

export function createSampleToken(now = Date.now()): string {
  const expiresAt = now + SAMPLE_COOKIE_MAX_AGE * 1000;
  return `${expiresAt}.${sign(expiresAt)}`;
}

export function verifySampleToken(token: string | undefined, now = Date.now()): boolean {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  const expiresAt = Number(exp);
  if (!sig || !Number.isFinite(expiresAt) || expiresAt < now) return false;
  const expected = Buffer.from(sign(expiresAt));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
