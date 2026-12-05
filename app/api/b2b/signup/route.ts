import { NextResponse } from "next/server";
import {
  BUSINESS_TYPE_OTHER_MAX,
  isBusinessType,
  validateBusinessType,
} from "@/lib/business-type";
import { allowedDomainForSignupEmail } from "@/lib/email-domain";
import { generateInviteToken } from "@/lib/invite-token";
import { resolvePlan } from "@/lib/plans";
import { passwordError } from "@/lib/password";
import { toE164 } from "@/lib/phone";
import { verifySignupProof } from "@/lib/signup-proof";
import { getSupabaseServer } from "@/lib/supabase-server";
import {
  COMPANY_NAME_MAX,
  EMAIL_PATTERN,
  JOB_TITLE_MAX,
  NAME_MAX,
  normalizeEmail,
  PHONE_MAX,
  splitFullName,
} from "@/lib/validation";

type Body = {
  company_name?: string;
  business_type?: string;
  business_type_other?: string;
  full_name?: string;
  job_title?: string;
  phone?: string;
  dial_code?: string;
  national_number?: string;
  email?: string;
  password?: string;
  password_confirm?: string;
  seat_count?: number;
  proof?: string;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const companyName = String(body.company_name ?? "").trim();
  const businessType = String(body.business_type ?? "").trim();
  const businessTypeOther = String(body.business_type_other ?? "").trim();
  const fullName = String(body.full_name ?? "").trim().replace(/\s+/g, " ");
  const jobTitle = String(body.job_title ?? "").trim();
  const email = normalizeEmail(String(body.email ?? ""));
  const password = String(body.password ?? "");
  const passwordConfirm = String(body.password_confirm ?? "");
  const seatCount = Number(body.seat_count);
  const proof = String(body.proof ?? "");

  const proofEmail = verifySignupProof(proof, email);
  if (!proofEmail) {
    return NextResponse.json(
      { error: "Verify your email before creating an account." },
      { status: 400 },
    );
  }

  if (!companyName || companyName.length > COMPANY_NAME_MAX) {
    return NextResponse.json(
      { error: `Company name is required (max ${COMPANY_NAME_MAX} characters).` },
      { status: 400 },
    );
  }

  const businessTypeError = validateBusinessType(businessType, businessTypeOther);
  if (businessTypeError || !isBusinessType(businessType)) {
    return NextResponse.json(
      { error: businessTypeError ?? "Choose the closest option." },
      { status: 400 },
    );
  }

  if (!fullName || fullName.length > NAME_MAX * 2) {
    return NextResponse.json({ error: "Full name is required." }, { status: 400 });
  }
  if (!jobTitle || jobTitle.length > JOB_TITLE_MAX) {
    return NextResponse.json(
      { error: `Job title is required (max ${JOB_TITLE_MAX} characters).` },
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

  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Enter a valid work email." }, { status: 400 });
  }
  const passwordProblem = passwordError(password, passwordConfirm);
  if (passwordProblem) {
    return NextResponse.json({ error: passwordProblem }, { status: 400 });
  }

  let plan;
  try {
    plan = resolvePlan(seatCount);
  } catch {
    return NextResponse.json({ error: "Choose how many seats you need." }, { status: 400 });
  }
  if (plan.isCustom) {
    return NextResponse.json(
      { error: "For 11+ seats, contact us — self-serve signup is for up to 10 seats." },
      { status: 400 },
    );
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

  const { firstName, lastName } = splitFullName(fullName);

  const { data: createdAuth, error: createAuthError } = await admin.auth.admin.createUser({
    email,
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

  const { data: company, error: companyError } = await admin
    .from("companies")
    .insert({
      name: companyName,
      customer_type: "b2b",
      subscription_status: "active",
      plan: plan.plan,
      seat_limit: plan.seatLimit,
      business_type: businessType,
      business_type_other:
        businessType === "other"
          ? businessTypeOther.slice(0, BUSINESS_TYPE_OTHER_MAX)
          : null,
      invite_token: generateInviteToken(),
      allowed_domain: allowedDomainForSignupEmail(email),
    })
    .select("id")
    .single();

  if (companyError || !company) {
    await admin.auth.admin.deleteUser(userId);
    return NextResponse.json(
      { error: "Could not create the company account. Try again." },
      { status: 500 },
    );
  }

  const { error: userError } = await admin.from("users").insert({
    id: userId,
    first_name: firstName.slice(0, NAME_MAX),
    last_name: lastName.slice(0, NAME_MAX),
    email,
    phone,
    job_title: jobTitle,
    company_id: company.id,
    role: "admin",
    status: "active",
    account_type: "b2b",
  });

  if (userError) {
    await admin.from("companies").delete().eq("id", company.id);
    await admin.auth.admin.deleteUser(userId);
    return NextResponse.json(
      { error: "Could not finish creating your profile. Try again." },
      { status: 500 },
    );
  }

  await admin
    .from("companies")
    .update({ primary_contact_user_id: userId })
    .eq("id", company.id);

  // Do not sign the user in — done screen links to /account/login.
  // Keep created:true for clients that still expect that flag on edge failures.
  return NextResponse.json({ ok: true, companyId: company.id, created: true });
}
