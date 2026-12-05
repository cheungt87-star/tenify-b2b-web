import { NextResponse } from "next/server";
import { logB2bEvent } from "@/lib/b2b-events";
import { requireCompanyAdmin } from "@/lib/company-auth";
import { generateInviteToken } from "@/lib/invite-token";
import { getSupabaseServer } from "@/lib/supabase-server";

export async function POST() {
  const ctx = await requireCompanyAdmin();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const token = generateInviteToken();
  const admin = getSupabaseServer();
  const { error } = await admin
    .from("companies")
    .update({
      invite_token: token,
      updated_at: new Date().toISOString(),
    })
    .eq("id", ctx.company.id);

  if (error) {
    return NextResponse.json({ error: "Could not reset invite link." }, { status: 500 });
  }

  await logB2bEvent("invite_link_reset", {}, ctx.user.id);

  return NextResponse.json({ token });
}
