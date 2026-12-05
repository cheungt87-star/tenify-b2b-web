import { createHash } from "node:crypto";
import { getSupabaseServer } from "@/lib/supabase-server";

const JOIN_WINDOW_MS = 60_000;
const JOIN_MAX_HITS = 20;

const LOGO_WINDOW_MS = 60 * 60 * 1000;
const LOGO_MAX_HITS = 5;

export const JOIN_RATE_LIMIT_ERROR =
  "Too many attempts. Please wait a minute and try again.";

export const LOGO_RATE_LIMIT_ERROR =
  "Too many uploads. Try again in an hour.";

function keyFromRequest(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  const ip = (fwd?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "unknown")
    .trim()
    .slice(0, 64);
  return createHash("sha256").update(`b2b-join:${ip}`).digest("hex").slice(0, 32);
}

/** Fixed window counter on `b2b_join_rate_limits`. Returns false when over limit. */
async function allowFixedWindow(
  key: string,
  windowMs: number,
  maxHits: number,
): Promise<boolean> {
  const admin = getSupabaseServer();
  const now = Date.now();

  const { data: row } = await admin
    .from("b2b_join_rate_limits")
    .select("hits, window_started_at")
    .eq("key", key)
    .maybeSingle();

  if (!row) {
    await admin.from("b2b_join_rate_limits").upsert({
      key,
      hits: 1,
      window_started_at: new Date(now).toISOString(),
    });
    return true;
  }

  const started = Date.parse(String(row.window_started_at));
  if (!Number.isFinite(started) || now - started >= windowMs) {
    await admin
      .from("b2b_join_rate_limits")
      .update({ hits: 1, window_started_at: new Date(now).toISOString() })
      .eq("key", key);
    return true;
  }

  const hits = Number(row.hits) || 0;
  if (hits >= maxHits) return false;

  await admin
    .from("b2b_join_rate_limits")
    .update({ hits: hits + 1 })
    .eq("key", key);
  return true;
}

/** Sliding fixed window per IP hash. Returns false when over limit. */
export async function allowJoinRequest(request: Request): Promise<boolean> {
  return allowFixedWindow(keyFromRequest(request), JOIN_WINDOW_MS, JOIN_MAX_HITS);
}

/** 5 logo upload attempts per company per hour (success + failure). */
export async function allowLogoUpload(companyId: string): Promise<boolean> {
  return allowFixedWindow(
    `logo-upload:${companyId}`,
    LOGO_WINDOW_MS,
    LOGO_MAX_HITS,
  );
}
