import { NextResponse } from "next/server";
import {
  getMemberLastActive,
  getSeatUsage,
  requireAccountContext,
} from "@/lib/company-auth";
import { getSupabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const ctx = await requireAccountContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = getSupabaseServer();
  const { data: members, error } = await admin
    .from("users")
    .select("id, first_name, last_name, email, job_title, phone, role, status")
    .eq("company_id", ctx.company.id)
    .neq("status", "disabled")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "Could not load team." }, { status: 500 });
  }

  const list = members ?? [];
  const lastActive = await getMemberLastActive(
    ctx.company.id,
    list.map((m) => String(m.id)),
  );

  return NextResponse.json({
    members: list.map((m) => ({
      ...m,
      last_active: lastActive[String(m.id)] ?? null,
    })),
    seats: await getSeatUsage(ctx.company.id),
    me: ctx.user,
  });
}
