import { NextResponse } from "next/server";
import { logB2bEvent } from "@/lib/b2b-events";
import {
  getCompanyInviteToken,
  requireCompanyAdmin,
} from "@/lib/company-auth";
import { emailDomain } from "@/lib/email-domain";
import { isFreeMailDomain } from "@/lib/free-mail";
import { getSupabaseServer } from "@/lib/supabase-server";

/** Admin-only: return invite token + domain lock state. Only path that exposes the token. */
export async function GET() {
  const ctx = await requireCompanyAdmin();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const token = await getCompanyInviteToken(ctx.company.id);
  if (!token) {
    return NextResponse.json({ error: "Invite link unavailable." }, { status: 500 });
  }

  return NextResponse.json({
    token,
    allowedDomain: ctx.company.allowedDomain,
    domainLockOn: Boolean(ctx.company.allowedDomain),
    canDomainLock: Boolean(ctx.company.allowedDomain) || !isFreeMailDomain(ctx.user.email),
    logoUrl: ctx.company.logoUrl,
    seatLimit: ctx.company.seatLimit,
  });
}

/** Toggle domain lock on/off. On restores the company domain from admin email when needed. */
export async function PATCH(request: Request) {
  const ctx = await requireCompanyAdmin();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: { domainLock?: boolean };
  try {
    body = (await request.json()) as { domainLock?: boolean };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (typeof body.domainLock !== "boolean") {
    return NextResponse.json({ error: "domainLock is required." }, { status: 400 });
  }

  const adminEmailDomain = emailDomain(ctx.user.email) || null;

  if (body.domainLock) {
    if (!adminEmailDomain || isFreeMailDomain(ctx.user.email)) {
      return NextResponse.json(
        { error: "Domain lock is not available for personal email addresses." },
        { status: 400 },
      );
    }
  }

  const nextDomain = body.domainLock ? adminEmailDomain : null;
  const admin = getSupabaseServer();
  const { error } = await admin
    .from("companies")
    .update({
      allowed_domain: nextDomain,
      updated_at: new Date().toISOString(),
    })
    .eq("id", ctx.company.id);

  if (error) {
    return NextResponse.json({ error: "Could not update domain lock." }, { status: 500 });
  }

  await logB2bEvent(
    "domain_lock_changed",
    { enabled: body.domainLock },
    ctx.user.id,
  );

  return NextResponse.json({
    allowedDomain: nextDomain,
    domainLockOn: Boolean(nextDomain),
  });
}
