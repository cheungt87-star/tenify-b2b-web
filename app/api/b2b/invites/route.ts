import { NextResponse } from "next/server";
import {
  getSeatUsage,
  requireCompanyAdmin,
  seatsAvailable,
} from "@/lib/company-auth";
import {
  createInviteToken,
  hashInviteToken,
  inviteExpiresAt,
  isCompanyRole,
} from "@/lib/invites";
import { SITE_URL } from "@/lib/site-config";
import { getSupabaseServer } from "@/lib/supabase-server";
import { EMAIL_PATTERN, normalizeEmail } from "@/lib/validation";

function inviteBaseUrl(request: Request): string {
  const origin = request.headers.get("origin");
  if (origin) return origin.replace(/\/$/, "");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "https";
  if (host) return `${proto}://${host}`;
  return SITE_URL;
}

export async function GET() {
  const ctx = await requireCompanyAdmin();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const admin = getSupabaseServer();
  const { data, error } = await admin
    .from("company_invites")
    .select("id, email, role, status, expires_at, created_at, accepted_at")
    .eq("company_id", ctx.company.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Could not load invites." }, { status: 500 });
  }

  const usage = await getSeatUsage(ctx.company.id);
  return NextResponse.json({ invites: data ?? [], seats: usage });
}

export async function POST(request: Request) {
  const ctx = await requireCompanyAdmin();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: { email?: string; role?: string };
  try {
    body = (await request.json()) as { email?: string; role?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = normalizeEmail(String(body.email ?? ""));
  const role = isCompanyRole(body.role) ? body.role : "general";
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }

  const usage = await getSeatUsage(ctx.company.id);
  if (!seatsAvailable(usage)) {
    return NextResponse.json(
      {
        error: `All ${usage.seatLimit} seats are in use. Upgrade your plan or remove a user before inviting.`,
      },
      { status: 409 },
    );
  }

  const admin = getSupabaseServer();
  const { data: existingUser } = await admin
    .from("users")
    .select("id, company_id")
    .eq("email", email)
    .maybeSingle();
  if (existingUser) {
    return NextResponse.json(
      {
        error:
          existingUser.company_id === ctx.company.id
            ? "That person is already on your team."
            : "That email already belongs to another Tenify account.",
      },
      { status: 409 },
    );
  }

  const { data: pending } = await admin
    .from("company_invites")
    .select("id")
    .eq("company_id", ctx.company.id)
    .eq("email", email)
    .eq("status", "pending")
    .maybeSingle();
  if (pending) {
    return NextResponse.json(
      { error: "An invite is already pending for that email." },
      { status: 409 },
    );
  }

  const token = createInviteToken();
  const tokenHash = hashInviteToken(token);
  const expiresAt = inviteExpiresAt().toISOString();

  const { data: invite, error } = await admin
    .from("company_invites")
    .insert({
      company_id: ctx.company.id,
      email,
      role,
      invited_by_user_id: ctx.user.id,
      token_hash: tokenHash,
      expires_at: expiresAt,
      status: "pending",
    })
    .select("id, email, role, status, expires_at, created_at")
    .single();

  if (error || !invite) {
    return NextResponse.json({ error: "Could not create invite." }, { status: 500 });
  }

  const inviteUrl = `${inviteBaseUrl(request)}/invite/${token}`;
  return NextResponse.json({ invite, inviteUrl, seats: await getSeatUsage(ctx.company.id) });
}
