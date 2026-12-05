import { PLAN_BANDS, type PlanKey } from "@/lib/plans";
import { getSupabaseServer } from "@/lib/supabase-server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type MembershipRole = "admin" | "general";

export type AccountUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  jobTitle: string | null;
  phone: string | null;
  role: MembershipRole;
  companyId: string;
  status: string;
};

export type AccountCompany = {
  id: string;
  name: string;
  logoUrl: string | null;
  logoStoragePath: string | null;
  plan: string | null;
  planName: string;
  seatLimit: number | null;
  subscriptionStatus: string | null;
  customerType: string | null;
  allowedDomain: string | null;
};

function mapRole(role: string | null | undefined): MembershipRole {
  return role === "admin" ? "admin" : "general";
}

export function planDisplayName(plan: string | null | undefined): string {
  if (!plan) return "Custom";
  if (plan === "custom") return "Custom";
  const band = PLAN_BANDS.find((b) => b.key === (plan as PlanKey));
  return band?.name ?? plan;
}

/** Current session user + company membership, or null if unauthenticated / not B2B. */
export async function getAccountContext(): Promise<{
  user: AccountUser;
  company: AccountCompany;
} | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) return null;

  const admin = getSupabaseServer();
  const { data: row, error } = await admin
    .from("users")
    .select(
      "id, email, first_name, last_name, job_title, phone, role, company_id, status, account_type",
    )
    .eq("id", authUser.id)
    .maybeSingle();

  if (error || !row?.company_id || row.account_type === "b2c") return null;

  const { data: company, error: companyError } = await admin
    .from("companies")
    .select(
      "id, name, logo_url, logo_storage_path, plan, seat_limit, subscription_status, customer_type, allowed_domain",
    )
    .eq("id", row.company_id)
    .maybeSingle();

  if (companyError || !company) return null;

  const plan = company.plan ? String(company.plan) : null;

  return {
    user: {
      id: row.id,
      email: String(row.email),
      firstName: String(row.first_name ?? ""),
      lastName: String(row.last_name ?? ""),
      jobTitle: row.job_title ? String(row.job_title) : null,
      phone: row.phone ? String(row.phone) : null,
      role: mapRole(row.role),
      companyId: String(row.company_id),
      status: String(row.status ?? "active"),
    },
    company: {
      id: company.id,
      name: String(company.name),
      logoUrl: company.logo_url ? String(company.logo_url) : null,
      logoStoragePath: company.logo_storage_path
        ? String(company.logo_storage_path)
        : null,
      plan,
      planName: planDisplayName(plan),
      seatLimit: typeof company.seat_limit === "number" ? company.seat_limit : null,
      subscriptionStatus: company.subscription_status
        ? String(company.subscription_status)
        : null,
      customerType: company.customer_type ? String(company.customer_type) : null,
      allowedDomain: company.allowed_domain
        ? String(company.allowed_domain).toLowerCase()
        : null,
    },
  };
}

export async function requireAccountContext() {
  const ctx = await getAccountContext();
  if (!ctx) return null;
  return ctx;
}

export async function requireCompanyAdmin() {
  const ctx = await getAccountContext();
  if (!ctx || ctx.user.role !== "admin") return null;
  return ctx;
}

/** Active members only (invite-link model — pending email invites no longer count). */
export async function getSeatUsage(companyId: string): Promise<{
  used: number;
  seatLimit: number | null;
  members: number;
  pendingInvites: number;
}> {
  const admin = getSupabaseServer();
  const [{ count: memberCount }, { data: company }] = await Promise.all([
    admin
      .from("users")
      .select("id", { count: "exact", head: true })
      .eq("company_id", companyId)
      .neq("status", "disabled"),
    admin.from("companies").select("seat_limit").eq("id", companyId).maybeSingle(),
  ]);

  const members = memberCount ?? 0;
  return {
    members,
    pendingInvites: 0,
    used: members,
    seatLimit: typeof company?.seat_limit === "number" ? company.seat_limit : null,
  };
}

export function seatsAvailable(usage: {
  used: number;
  seatLimit: number | null;
}): boolean {
  if (usage.seatLimit == null) return true;
  return usage.used < usage.seatLimit;
}

export type CompanyActivitySummary = {
  reportsLast30Days: number;
  activeMembers: number;
  totalMembers: number;
};

/** Reports = completed inspections for the company in the last 30 days.
 *  Active member = completed a report in the last 7 days. */
export async function getCompanyActivitySummary(
  companyId: string,
  memberIds: string[],
): Promise<CompanyActivitySummary> {
  const admin = getSupabaseServer();
  const now = Date.now();
  const since30 = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();
  const since7 = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();

  const { count: reportsLast30Days } = await admin
    .from("inspections")
    .select("id", { count: "exact", head: true })
    .eq("company_id", companyId)
    .eq("status", "completed")
    .gte("completion_time", since30);

  let activeMembers = 0;
  if (memberIds.length > 0) {
    const { data: recent } = await admin
      .from("inspections")
      .select("conducted_by_user_id")
      .eq("company_id", companyId)
      .eq("status", "completed")
      .gte("completion_time", since7)
      .in("conducted_by_user_id", memberIds);

    activeMembers = new Set(
      (recent ?? []).map((r) => String(r.conducted_by_user_id)),
    ).size;
  }

  return {
    reportsLast30Days: reportsLast30Days ?? 0,
    activeMembers,
    totalMembers: memberIds.length,
  };
}

/** Last completed report time per member (ISO), for “Last active” column. */
export async function getMemberLastActive(
  companyId: string,
  memberIds: string[],
): Promise<Record<string, string | null>> {
  const result: Record<string, string | null> = {};
  for (const id of memberIds) result[id] = null;
  if (memberIds.length === 0) return result;

  const admin = getSupabaseServer();
  const { data } = await admin
    .from("inspections")
    .select("conducted_by_user_id, completion_time")
    .eq("company_id", companyId)
    .eq("status", "completed")
    .in("conducted_by_user_id", memberIds)
    .order("completion_time", { ascending: false })
    .limit(500);

  for (const row of data ?? []) {
    const uid = String(row.conducted_by_user_id);
    if (result[uid]) continue;
    result[uid] = row.completion_time ? String(row.completion_time) : null;
  }
  return result;
}

/** Admin-only: fetch invite_token via service role. */
export async function getCompanyInviteToken(
  companyId: string,
): Promise<string | null> {
  const admin = getSupabaseServer();
  const { data } = await admin
    .from("companies")
    .select("invite_token")
    .eq("id", companyId)
    .maybeSingle();
  return data?.invite_token ? String(data.invite_token) : null;
}
