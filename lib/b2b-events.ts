import { randomUUID } from "node:crypto";
import { getSupabaseServer } from "@/lib/supabase-server";

export type B2bEventName =
  | "logo_uploaded"
  | "invite_link_copied"
  | "invite_link_reset"
  | "domain_lock_changed"
  | "member_joined_via_link"
  | "member_role_changed"
  | "member_removed";

/**
 * Server-side portal analytics. Props must be enums/counts only — never tokens,
 * emails, names, or free text. Inserts via service role (session uid may be null
 * on join); allowlist is still enforced in app code.
 */
export async function logB2bEvent(
  eventName: B2bEventName,
  props: Record<string, string | number | boolean | null> = {},
  userId: string | null = null,
): Promise<void> {
  try {
    const admin = getSupabaseServer();
    await admin.from("app_events").insert({
      id: randomUUID(),
      user_id: userId,
      event_name: eventName,
      props,
      platform: "b2b-web",
      occurred_at: new Date().toISOString(),
    });
  } catch {
    // Analytics must never break the product path.
  }
}
