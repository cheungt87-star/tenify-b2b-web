import { NextResponse } from "next/server";
import {
  hashSignupOtp,
  isValidOtpShape,
  otpHashesMatch,
  SIGNUP_OTP_GENERIC_ERROR,
  SIGNUP_OTP_MAX_ATTEMPTS,
} from "@/lib/signup-otp";
import { createSignupProof } from "@/lib/signup-proof";
import { getSupabaseServer } from "@/lib/supabase-server";
import { EMAIL_PATTERN, normalizeEmail } from "@/lib/validation";

type Body = {
  email?: string;
  code?: string;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = normalizeEmail(String(body.email ?? ""));
  const code = String(body.code ?? "").replace(/\D/g, "");

  if (!EMAIL_PATTERN.test(email) || !isValidOtpShape(code)) {
    return NextResponse.json({ error: SIGNUP_OTP_GENERIC_ERROR }, { status: 400 });
  }

  const admin = getSupabaseServer();
  const { data: row } = await admin
    .from("b2b_signup_otps")
    .select("code_hash, attempts, expires_at")
    .eq("email", email)
    .maybeSingle();

  if (!row) {
    return NextResponse.json({ error: SIGNUP_OTP_GENERIC_ERROR }, { status: 400 });
  }

  const attempts = Number(row.attempts) || 0;
  if (attempts >= SIGNUP_OTP_MAX_ATTEMPTS) {
    return NextResponse.json({ error: SIGNUP_OTP_GENERIC_ERROR }, { status: 400 });
  }

  const expiresAt = Date.parse(String(row.expires_at));
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) {
    return NextResponse.json({ error: SIGNUP_OTP_GENERIC_ERROR }, { status: 400 });
  }

  const ok = otpHashesMatch(String(row.code_hash), hashSignupOtp(code));
  if (!ok) {
    await admin
      .from("b2b_signup_otps")
      .update({ attempts: attempts + 1 })
      .eq("email", email);
    return NextResponse.json({ error: SIGNUP_OTP_GENERIC_ERROR }, { status: 400 });
  }

  await admin.from("b2b_signup_otps").delete().eq("email", email);

  const proof = createSignupProof(email);
  return NextResponse.json({ ok: true, proof });
}
