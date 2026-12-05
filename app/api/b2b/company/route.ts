import { NextResponse } from "next/server";
import {
  getCompanyInviteToken,
  getSeatUsage,
  requireAccountContext,
  requireCompanyAdmin,
} from "@/lib/company-auth";
import { getSupabaseServer } from "@/lib/supabase-server";
import { COMPANY_NAME_MAX } from "@/lib/validation";

export async function GET() {
  const ctx = await requireAccountContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const seats = await getSeatUsage(ctx.company.id);
  const isAdmin = ctx.user.role === "admin";

  let inviteToken: string | null = null;
  if (isAdmin) {
    inviteToken = await getCompanyInviteToken(ctx.company.id);
  }

  return NextResponse.json({
    user: ctx.user,
    company: {
      ...ctx.company,
      // Never send invite_token to General.
      ...(isAdmin && inviteToken ? { inviteToken } : {}),
    },
    seats,
  });
}

export async function PATCH(request: Request) {
  const ctx = await requireCompanyAdmin();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: { name?: string };
  try {
    body = (await request.json()) as { name?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  if (!name || name.length > COMPANY_NAME_MAX) {
    return NextResponse.json(
      { error: `Company name is required (max ${COMPANY_NAME_MAX} characters).` },
      { status: 400 },
    );
  }

  const admin = getSupabaseServer();
  const { data, error } = await admin
    .from("companies")
    .update({ name, updated_at: new Date().toISOString() })
    .eq("id", ctx.company.id)
    .select("id, name")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Could not update company name." }, { status: 500 });
  }

  return NextResponse.json({ company: data });
}
