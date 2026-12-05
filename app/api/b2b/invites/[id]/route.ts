import { NextResponse } from "next/server";
import { requireCompanyAdmin } from "@/lib/company-auth";
import { getSupabaseServer } from "@/lib/supabase-server";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  const ctx = await requireCompanyAdmin();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const admin = getSupabaseServer();
  const { data, error } = await admin
    .from("company_invites")
    .update({ status: "revoked" })
    .eq("id", id)
    .eq("company_id", ctx.company.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Could not revoke invite." }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Invite not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
