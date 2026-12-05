import { redirect } from "next/navigation";
import { CompanyProfileCard } from "@/components/b2b/company-profile-card";
import { TeamCard, type TeamMember } from "@/components/b2b/team-card";
import {
  getAccountContext,
  getCompanyActivitySummary,
  getCompanyInviteToken,
  getMemberLastActive,
  getSeatUsage,
} from "@/lib/company-auth";
import { emailDomain } from "@/lib/email-domain";
import { isFreeMailDomain } from "@/lib/free-mail";
import { getSupabaseServer } from "@/lib/supabase-server";

export default async function AccountPage() {
  const ctx = await getAccountContext();
  if (!ctx) redirect("/account/login");

  const admin = getSupabaseServer();
  const isAdmin = ctx.user.role === "admin";

  const [{ data: members }, seats, inviteToken] = await Promise.all([
    admin
      .from("users")
      .select("id, first_name, last_name, email, job_title, phone, role, status")
      .eq("company_id", ctx.company.id)
      .neq("status", "disabled")
      .order("created_at", { ascending: true }),
    getSeatUsage(ctx.company.id),
    isAdmin ? getCompanyInviteToken(ctx.company.id) : Promise.resolve(null),
  ]);

  const list = members ?? [];
  const memberIds = list.map((m) => String(m.id));
  const [lastActive, activity] = await Promise.all([
    getMemberLastActive(ctx.company.id, memberIds),
    getCompanyActivitySummary(ctx.company.id, memberIds),
  ]);

  const teamMembers: TeamMember[] = list.map((m) => ({
    id: String(m.id),
    first_name: String(m.first_name ?? ""),
    last_name: String(m.last_name ?? ""),
    email: String(m.email ?? ""),
    job_title: m.job_title ? String(m.job_title) : null,
    role: String(m.role ?? "general"),
    status: String(m.status ?? "active"),
    last_active: lastActive[String(m.id)] ?? null,
  }));

  const initial =
    ctx.company.name
      .split(/\s+/)
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";

  const domainLabel =
    ctx.company.allowedDomain ??
    (!isFreeMailDomain(ctx.user.email) ? emailDomain(ctx.user.email) : null);

  return (
    <div className="flex flex-col gap-4">
      <div className="mb-2 flex items-center gap-4">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-neutral-200 bg-true-white ${
            ctx.company.logoUrl
              ? ""
              : "border-dashed border-neutral-300 bg-panel-grey text-[22px] font-extrabold text-neutral-600"
          }`}
          aria-hidden="true"
        >
          {ctx.company.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={ctx.company.logoUrl}
              alt=""
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            initial
          )}
        </div>
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-tight text-navy-900 max-[760px]:text-2xl">
            {ctx.company.name}
          </h1>
          <p className="mt-1.5 text-[15px] font-semibold text-neutral-600">
            {activity.reportsLast30Days} reports in 30 days · {activity.activeMembers} of{" "}
            {activity.totalMembers} active
          </p>
        </div>
      </div>

      <CompanyProfileCard
        isAdmin={isAdmin}
        companyName={ctx.company.name}
        logoUrl={ctx.company.logoUrl}
      />

      <TeamCard
        isAdmin={isAdmin}
        meId={ctx.user.id}
        companyName={ctx.company.name}
        planName={ctx.company.planName}
        allowedDomain={ctx.company.allowedDomain}
        domainLabel={domainLabel}
        inviteToken={inviteToken}
        members={teamMembers}
        seats={seats}
      />

      <p className="mt-1 text-sm text-neutral-600">
        Inspections run in the Tenify iPhone app. Sign in there with the same email and
        password.
      </p>
    </div>
  );
}
