import { NextResponse } from "next/server";
import { lookupPendingInvite } from "@/lib/invite-lookup";
import { getSeatUsage, seatsAvailable } from "@/lib/company-auth";
import { getSupabaseServer } from "@/lib/supabase-server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { passwordError } from "@/lib/password";
import {
  JOB_TITLE_MAX,
  NAME_MAX,
  PHONE_MAX,
  splitFullName,
} from "@/lib/validation";

type Body = {
  token?: string;
  full_name?: string;
  job_title?: string;
  phone?: string;
  password?: string;
  password_confirm?: string;
};

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const result = await lookupPendingInvite(token);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ invite: result.invite });
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const token = String(body.token ?? "");
  const result = await lookupPendingInvite(token);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const fullName = String(body.full_name ?? "").trim().replace(/\s+/g, " ");
  const jobTitle = String(body.job_title ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const password = String(body.password ?? "");
  const passwordConfirm = String(body.password_confirm ?? "");

  if (!fullName) {
    return NextResponse.json({ error: "Full name is required." }, { status: 400 });
  }
  if (!jobTitle || jobTitle.length > JOB_TITLE_MAX) {
    return NextResponse.json({ error: "Job title is required." }, { status: 400 });
  }
  if (!phone || phone.length > PHONE_MAX) {
    return NextResponse.json({ error: "Phone is required." }, { status: 400 });
  }
  const passwordProblem = passwordError(password, passwordConfirm);
  if (passwordProblem) {
    return NextResponse.json({ error: passwordProblem }, { status: 400 });
  }

  // Re-check seats immediately before creating the user.
  const usage = await getSeatUsage(result.invite.companyId);
  if (!seatsAvailable(usage)) {
    return NextResponse.json(
      {
        error:
          "Your company has no seats left. Ask your admin to free a seat or upgrade the plan.",
      },
      { status: 409 },
    );
  }

  const admin = getSupabaseServer();
  const email = result.invite.email;
  const { firstName, lastName } = splitFullName(fullName);

  const { data: createdAuth, error: createAuthError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: fullName, account_type: "b2b" },
  });
  if (createAuthError || !createdAuth.user) {
    const message = createAuthError?.message?.toLowerCase().includes("already")
      ? "That email already has an account."
      : "Could not create your account. Try again.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const userId = createdAuth.user.id;
  const role = result.invite.role === "admin" ? "admin" : "general";

  const { error: userError } = await admin.from("users").insert({
    id: userId,
    first_name: firstName.slice(0, NAME_MAX),
    last_name: lastName.slice(0, NAME_MAX),
    email,
    phone,
    job_title: jobTitle,
    company_id: result.invite.companyId,
    role,
    status: "active",
    account_type: "b2b",
  });

  if (userError) {
    await admin.auth.admin.deleteUser(userId);
    return NextResponse.json(
      { error: "Could not finish creating your profile. Try again." },
      { status: 500 },
    );
  }

  await admin
    .from("company_invites")
    .update({ status: "accepted", accepted_at: new Date().toISOString() })
    .eq("id", result.invite.id)
    .eq("status", "pending");

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signInWithPassword({ email, password });

  return NextResponse.json({ ok: true });
}
