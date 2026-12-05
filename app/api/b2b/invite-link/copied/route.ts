import { NextResponse } from "next/server";
import { logB2bEvent } from "@/lib/b2b-events";
import { requireCompanyAdmin } from "@/lib/company-auth";

/** Fire invite_link_copied without accepting or logging the token. */
export async function POST() {
  const ctx = await requireCompanyAdmin();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await logB2bEvent("invite_link_copied", {}, ctx.user.id);
  return NextResponse.json({ ok: true });
}
