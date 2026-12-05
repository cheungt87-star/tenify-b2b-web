import { NextResponse } from "next/server";
import {
  allowJoinRequest,
  JOIN_RATE_LIMIT_ERROR,
} from "@/lib/join-rate-limit";
import { getSupabaseServer } from "@/lib/supabase-server";

/**
 * Public preview for /join/[token].
 * Invalid only for bad or reset token — missing logo does not invalidate.
 */
export async function GET(request: Request) {
  if (!(await allowJoinRequest(request))) {
    return NextResponse.json({ error: JOIN_RATE_LIMIT_ERROR }, { status: 429 });
  }

  const url = new URL(request.url);
  const token = url.searchParams.get("token")?.trim() ?? "";
  if (!token) {
    return NextResponse.json({ valid: false });
  }

  const admin = getSupabaseServer();
  const { data } = await admin
    .from("companies")
    .select("id, name, logo_url")
    .eq("invite_token", token)
    .maybeSingle();

  if (!data?.name) {
    return NextResponse.json({ valid: false });
  }

  return NextResponse.json({
    valid: true,
    companyName: String(data.name),
    logoUrl: data.logo_url ? String(data.logo_url) : null,
  });
}
