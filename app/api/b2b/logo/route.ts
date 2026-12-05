import { NextResponse } from "next/server";
import { logB2bEvent } from "@/lib/b2b-events";
import { requireCompanyAdmin } from "@/lib/company-auth";
import {
  allowLogoUpload,
  LOGO_RATE_LIMIT_ERROR,
} from "@/lib/join-rate-limit";
import { processLogoUpload } from "@/lib/logo-process";
// sharp stays server-only via logo-process
import { getSupabaseServer } from "@/lib/supabase-server";

const BUCKET = "company-logos";

export async function PUT(request: Request) {
  const ctx = await requireCompanyAdmin();
  if (!ctx) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (!(await allowLogoUpload(ctx.company.id))) {
    return NextResponse.json(
      { error: LOGO_RATE_LIMIT_ERROR },
      { status: 429 },
    );
  }

  const form = await request.formData();
  const file = form.get("logo");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a logo file." }, { status: 400 });
  }

  const processed = await processLogoUpload(file);
  if (!processed.ok) {
    return NextResponse.json({ error: processed.error }, { status: 400 });
  }

  const { logo } = processed;
  const admin = getSupabaseServer();
  const path = `${ctx.company.id}/logo.${logo.extension}`;

  // Clear other extensions so only one logo.* remains.
  const { data: existing } = await admin.storage.from(BUCKET).list(ctx.company.id, {
    limit: 20,
  });
  const toRemove = (existing ?? [])
    .filter((obj) => /^logo\./i.test(obj.name) && obj.name !== `logo.${logo.extension}`)
    .map((obj) => `${ctx.company.id}/${obj.name}`);
  if (toRemove.length) {
    await admin.storage.from(BUCKET).remove(toRemove);
  }

  const { error: uploadError } = await admin.storage.from(BUCKET).upload(path, logo.bytes, {
    contentType: logo.contentType,
    upsert: true,
  });
  if (uploadError) {
    return NextResponse.json({ error: "Could not upload logo." }, { status: 500 });
  }

  const { data: publicUrl } = admin.storage.from(BUCKET).getPublicUrl(path);
  // Cache-bust so clients see the new file immediately after replace.
  const logoUrl = `${publicUrl.publicUrl}?v=${Date.now()}`;

  const { error: updateError } = await admin
    .from("companies")
    .update({
      logo_storage_path: path,
      logo_url: logoUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("id", ctx.company.id);

  if (updateError) {
    return NextResponse.json(
      { error: "Logo uploaded but company record failed." },
      { status: 500 },
    );
  }

  await logB2bEvent("logo_uploaded", { extension: logo.extension }, ctx.user.id);

  return NextResponse.json({
    logoStoragePath: path,
    logoUrl,
  });
}

/** Alias — clients may still POST. */
export async function POST(request: Request) {
  return PUT(request);
}
