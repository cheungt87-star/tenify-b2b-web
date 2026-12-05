import { NextResponse } from "next/server";
import { logB2bEvent } from "@/lib/b2b-events";
import { requireCompanyAdmin } from "@/lib/company-auth";
import { isCompanyRole } from "@/lib/invites";
import { getSupabaseServer } from "@/lib/supabase-server";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const ctx = await requireCompanyAdmin();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id: userId } = await params;
  if (!userId) {
    return NextResponse.json({ error: "User id is required." }, { status: 400 });
  }
  if (userId === ctx.user.id) {
    return NextResponse.json(
      { error: "You cannot change your own role." },
      { status: 400 },
    );
  }

  let body: { role?: string };
  try {
    body = (await request.json()) as { role?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.role || !isCompanyRole(body.role)) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }

  const admin = getSupabaseServer();
  const { data, error } = await admin
    .from("users")
    .update({ role: body.role, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .eq("company_id", ctx.company.id)
    .select("id, role, status")
    .maybeSingle();

  if (error) {
    const message = error.message.includes("at least one active admin")
      ? "Company must keep at least one active admin."
      : "Could not update team member.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  if (!data) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  await logB2bEvent(
    "member_role_changed",
    { role: body.role },
    ctx.user.id,
  );

  return NextResponse.json({ user: data });
}

/** Remove from company: clear company_id. Reports stay via inspections.company_id. */
export async function DELETE(_request: Request, { params }: Params) {
  const ctx = await requireCompanyAdmin();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id: userId } = await params;
  if (!userId) {
    return NextResponse.json({ error: "User id is required." }, { status: 400 });
  }
  if (userId === ctx.user.id) {
    return NextResponse.json(
      { error: "You cannot remove yourself." },
      { status: 400 },
    );
  }

  const admin = getSupabaseServer();
  const { data: target } = await admin
    .from("users")
    .select("id, role, status, company_id")
    .eq("id", userId)
    .eq("company_id", ctx.company.id)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  // Clearing company_id on the last admin is blocked by users_preserve_last_company_admin.
  const { error } = await admin
    .from("users")
    .update({
      company_id: null,
      role: "general",
      account_type: "b2c",
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .eq("company_id", ctx.company.id);

  if (error) {
    const message = error.message.includes("at least one active admin")
      ? "Company must keep at least one active admin."
      : "Could not remove team member.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  await logB2bEvent("member_removed", {}, ctx.user.id);

  return NextResponse.json({ ok: true });
}
