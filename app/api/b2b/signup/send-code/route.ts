import { NextResponse } from "next/server";
import { sendSignupOtpEmail } from "@/lib/signup-email";
import {
  generateSignupOtp,
  hashSignupOtp,
  SIGNUP_OTP_RATE_LIMIT_ERROR,
  SIGNUP_OTP_RESEND_COOLDOWN_MS,
  SIGNUP_OTP_SEND_GENERIC_ERROR,
  SIGNUP_OTP_TTL_MS,
} from "@/lib/signup-otp";
import { getSupabaseServer } from "@/lib/supabase-server";
import { EMAIL_PATTERN, normalizeEmail } from "@/lib/validation";

type Body = {
  email?: string;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = normalizeEmail(String(body.email ?? ""));
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Enter a valid work email." }, { status: 400 });
  }

  const admin = getSupabaseServer();

  const { data: existing } = await admin
    .from("users")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (existing) {
    return NextResponse.json(
      { error: "That email already has an account. Sign in instead." },
      { status: 409 },
    );
  }

  const { data: prior } = await admin
    .from("b2b_signup_otps")
    .select("last_sent_at")
    .eq("email", email)
    .maybeSingle();

  if (prior?.last_sent_at) {
    const lastSent = Date.parse(String(prior.last_sent_at));
    if (Number.isFinite(lastSent) && Date.now() - lastSent < SIGNUP_OTP_RESEND_COOLDOWN_MS) {
      return NextResponse.json({ error: SIGNUP_OTP_RATE_LIMIT_ERROR }, { status: 429 });
    }
  }

  const code = generateSignupOtp();
  const codeHash = hashSignupOtp(code);
  const expiresAt = new Date(Date.now() + SIGNUP_OTP_TTL_MS).toISOString();
  const nowIso = new Date().toISOString();

  const { error: upsertError } = await admin.from("b2b_signup_otps").upsert(
    {
      email,
      code_hash: codeHash,
      attempts: 0,
      expires_at: expiresAt,
      last_sent_at: nowIso,
    },
    { onConflict: "email" },
  );

  if (upsertError) {
    return NextResponse.json({ error: SIGNUP_OTP_SEND_GENERIC_ERROR }, { status: 500 });
  }

  const sent = await sendSignupOtpEmail(email, code);
  if (!sent.ok) {
    return NextResponse.json({ error: SIGNUP_OTP_SEND_GENERIC_ERROR }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
