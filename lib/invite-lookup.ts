import { hashInviteToken } from "@/lib/invites";
import { getSeatUsage, seatsAvailable } from "@/lib/company-auth";
import { getSupabaseServer } from "@/lib/supabase-server";

export type InvitePreview = {
  id: string;
  email: string;
  role: string;
  companyId: string;
  companyName: string;
  expiresAt: string;
};

export type InviteLookupResult =
  | { ok: true; invite: InvitePreview }
  | { ok: false; error: string; status: number };

export async function lookupPendingInvite(token: string): Promise<InviteLookupResult> {
  if (!token || token.length < 20) {
    return { ok: false, error: "This invite link is invalid.", status: 400 };
  }

  const admin = getSupabaseServer();
  const tokenHash = hashInviteToken(token);
  const { data: invite, error } = await admin
    .from("company_invites")
    .select("id, email, role, company_id, status, expires_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (error || !invite) {
    return { ok: false, error: "This invite link is invalid or has expired.", status: 404 };
  }
  if (invite.status !== "pending") {
    return {
      ok: false,
      error: "This invite is no longer active.",
      status: 410,
    };
  }
  if (new Date(invite.expires_at).getTime() < Date.now()) {
    await admin
      .from("company_invites")
      .update({ status: "expired" })
      .eq("id", invite.id)
      .eq("status", "pending");
    return { ok: false, error: "This invite has expired. Ask your admin for a new one.", status: 410 };
  }

  const usage = await getSeatUsage(invite.company_id);
  if (!seatsAvailable(usage)) {
    return {
      ok: false,
      error:
        "Your company has no seats left. Ask your admin to free a seat or upgrade the plan.",
      status: 409,
    };
  }

  const { data: company } = await admin
    .from("companies")
    .select("id, name")
    .eq("id", invite.company_id)
    .maybeSingle();

  return {
    ok: true,
    invite: {
      id: invite.id,
      email: String(invite.email),
      role: String(invite.role),
      companyId: invite.company_id,
      companyName: company?.name ? String(company.name) : "Your company",
      expiresAt: invite.expires_at,
    },
  };
}
