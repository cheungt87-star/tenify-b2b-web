import { NextResponse } from "next/server";
import { logB2bEvent } from "@/lib/b2b-events";
import {
  allowJoinRequest,
  JOIN_RATE_LIMIT_ERROR,
} from "@/lib/join-rate-limit";
import { passwordError } from "@/lib/password";
import { toE164 } from "@/lib/phone";
import { verifySignupProof } from "@/lib/signup-proof";
import { getSupabaseServer } from "@/lib/supabase-server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  EMAIL_PATTERN,
  JOB_TITLE_MAX,
  NAME_MAX,
  normalizeEmail,
  PHONE_MAX,
  splitFullName,
} from "@/lib/validation";

type Body = {
  token?: string;
  full_name?: string;
  job_title?: string;
  dial_code?: string;
  national_number?: string;
  phone?: string;
  email?: string;
  password?: string;
  password_confirm?: string;
  proof?: string;
};

const INVALID = "This link is no longer valid.";

/**
 * Public join. Email must match OTP proof (verified server-side).
 * Membership is created via join_company_via_invite which locks the company row.
 */
export async function POST(request: Request) {
  if (!(await allowJoinRequest(request))) {
    return NextResponse.json({ error: JOIN_RATE_LIMIT_ERROR }, { status: 429 });
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const token = String(body.token ?? "").trim();
  const email = normalizeEmail(String(body.email ?? ""));
  const proof = String(body.proof ?? "");
  const fullName = String(body.full_name ?? "").trim().replace(/\s+/g, " ");
  const jobTitle = String(body.job_title ?? "").trim();
  const password = String(body.password ?? "");
  const passwordConfirm = String(body.password_confirm ?? "");

  if (!token) {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }

  const proofEmail = verifySignupProof(proof, email);
  if (!proofEmail) {
    return NextResponse.json(
      { error: "Verify your email before joining." },
      { status: 400 },
    );
  }

  if (!EMAIL_PATTERN.test(proofEmail)) {
    return NextResponse.json({ error: "Enter a valid work email." }, { status: 400 });
  }
  if (!fullName || fullName.length > NAME_MAX * 2) {
    return NextResponse.json({ error: "Full name is required." }, { status: 400 });
  }
  if (!jobTitle || jobTitle.length > JOB_TITLE_MAX) {
    return NextResponse.json(
      { error: `Role is required (max ${JOB_TITLE_MAX} characters).` },
      { status: 400 },
    );
  }

  let phone = String(body.phone ?? "").trim();
  if (body.dial_code != null || body.national_number != null) {
    const built = toE164(String(body.dial_code ?? ""), String(body.national_number ?? ""));
    if (!built) {
      return NextResponse.json({ error: "Enter a valid phone number." }, { status: 400 });
    }
    phone = built;
  }
  if (!phone || phone.length > PHONE_MAX || !/^\+\d{7,15}$/.test(phone)) {
    return NextResponse.json({ error: "Enter a valid phone number." }, { status: 400 });
  }

  const passwordProblem = passwordError(password, passwordConfirm);
  if (passwordProblem) {
    return NextResponse.json({ error: passwordProblem }, { status: 400 });
  }

  const admin = getSupabaseServer();

  // Invalid only for unknown or reset token — logo is not required to join.
  const { data: company } = await admin
    .from("companies")
    .select("id")
    .eq("invite_token", token)
    .maybeSingle();
  if (!company) {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }

  const { data: existing } = await admin
    .from("users")
    .select("id")
    .eq("email", proofEmail)
    .maybeSingle();
  if (existing) {
    return NextResponse.json(
      { error: "That email already has an account. Sign in instead." },
      { status: 409 },
    );
  }

  const { firstName, lastName } = splitFullName(fullName);

  const { data: createdAuth, error: createAuthError } = await admin.auth.admin.createUser({
    email: proofEmail,
    password,
    email_confirm: true,
    user_metadata: { name: fullName, account_type: "b2b" },
  });
  if (createAuthError || !createdAuth.user) {
    const message = createAuthError?.message?.toLowerCase().includes("already")
      ? "That email already has an account. Sign in instead."
      : "Could not create your account. Try again.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const userId = createdAuth.user.id;

  const { data: joinResult, error: joinError } = await admin.rpc(
    "join_company_via_invite",
    {
      p_invite_token: token,
      p_user_id: userId,
      p_first_name: firstName.slice(0, NAME_MAX),
      p_last_name: lastName.slice(0, NAME_MAX),
      p_phone: phone,
      p_job_title: jobTitle.slice(0, JOB_TITLE_MAX),
    },
  );

  if (joinError) {
    await admin.auth.admin.deleteUser(userId);
    const msg = joinError.message || "";
    if (msg.includes("domain_mismatch")) {
      return NextResponse.json(
        { error: "Use your company email address to join." },
        { status: 400 },
      );
    }
    if (msg.includes("seats_full")) {
      return NextResponse.json(
        { error: "All seats are used. Ask an admin to free a seat." },
        { status: 409 },
      );
    }
    if (msg.includes("invalid_invite")) {
      return NextResponse.json({ error: INVALID }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not join the company." }, { status: 500 });
  }

  await logB2bEvent("member_joined_via_link", {}, userId);

  // Sign in so they land in /account.
  const supabase = await createSupabaseServerClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: proofEmail,
    password,
  });
  if (signInError) {
    return NextResponse.json({
      ok: true,
      signedIn: false,
      companyId: (joinResult as { company_id?: string } | null)?.company_id,
    });
  }

  return NextResponse.json({
    ok: true,
    signedIn: true,
    companyId: (joinResult as { company_id?: string } | null)?.company_id,
  });
}
