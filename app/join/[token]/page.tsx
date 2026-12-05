import type { Metadata } from "next";
import { JoinForm } from "@/components/b2b/join-form";
import { getSupabaseServer } from "@/lib/supabase-server";

type Props = { params: Promise<{ token: string }> };

export const metadata: Metadata = {
  title: "Join your team on Tenify",
  robots: { index: false, follow: false },
  other: {
    referrer: "no-referrer",
  },
};

const INVALID_COPY = "This link is no longer valid.";

export default async function JoinPage({ params }: Props) {
  const { token } = await params;
  const admin = getSupabaseServer();

  // Invalid only for unknown or reset token — never because logo is missing.
  const { data } = token
    ? await admin
        .from("companies")
        .select("name, logo_url")
        .eq("invite_token", token)
        .maybeSingle()
    : { data: null };

  const valid = Boolean(data?.name);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-10 md:py-16">
      {!valid ? (
        <div className="rounded-[24px] border border-neutral-200 bg-true-white p-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
            {INVALID_COPY}
          </h1>
          <p className="mt-3 text-sm text-neutral-600">
            Ask your company admin for a new invite link.
          </p>
        </div>
      ) : (
        <JoinForm
          token={token}
          companyName={String(data!.name)}
          logoUrl={data!.logo_url ? String(data!.logo_url) : null}
        />
      )}
    </main>
  );
}
