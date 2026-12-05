import type { Metadata } from "next";
import { InviteAcceptForm } from "@/components/b2b/invite-accept-form";
import { lookupPendingInvite } from "@/lib/invite-lookup";

type Props = { params: Promise<{ token: string }> };

export const metadata: Metadata = {
  title: "Accept your Tenify invite",
  robots: { index: false, follow: false },
};

export default async function InvitePage({ params }: Props) {
  const { token } = await params;
  const result = await lookupPendingInvite(token);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-10 md:py-16">
      <h1 className="font-display text-[clamp(28px,5vw,36px)] font-black tracking-[-0.03em] text-navy-900">
        Accept invite
      </h1>
      {!result.ok ? (
        <p role="alert" className="mt-6 text-[15px] font-semibold text-danger">
          {result.error}
        </p>
      ) : (
        <div className="mt-8 rounded-[24px] border border-neutral-200 bg-panel-grey/50 p-6">
          <InviteAcceptForm
            token={token}
            email={result.invite.email}
            companyName={result.invite.companyName}
            role={result.invite.role}
          />
        </div>
      )}
    </main>
  );
}
