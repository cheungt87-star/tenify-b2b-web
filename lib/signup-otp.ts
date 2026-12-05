import { createHash, randomInt, timingSafeEqual } from "node:crypto";

export const SIGNUP_OTP_LENGTH = 6;
export const SIGNUP_OTP_TTL_MS = 15 * 60 * 1000; // 15 minutes
export const SIGNUP_OTP_RESEND_COOLDOWN_MS = 30 * 1000;
export const SIGNUP_OTP_MAX_ATTEMPTS = 5;

export const SIGNUP_OTP_GENERIC_ERROR =
  "That code is invalid or has expired. Check the latest email or request a new code.";
export const SIGNUP_OTP_SEND_GENERIC_ERROR =
  "Could not send the code. Please try again.";
export const SIGNUP_OTP_RATE_LIMIT_ERROR =
  "Too many attempts. Please wait a minute and try again.";

export function generateSignupOtp(): string {
  return String(randomInt(0, 10 ** SIGNUP_OTP_LENGTH)).padStart(SIGNUP_OTP_LENGTH, "0");
}

export function hashSignupOtp(code: string): string {
  return createHash("sha256").update(`b2b-signup-otp:${code}`).digest("hex");
}

export function otpHashesMatch(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function isValidOtpShape(code: string): boolean {
  return new RegExp(`^\\d{${SIGNUP_OTP_LENGTH}}$`).test(code);
}
