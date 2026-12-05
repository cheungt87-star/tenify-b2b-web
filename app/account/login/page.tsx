import type { Metadata } from "next";
import { Suspense } from "react";
import { B2BLoginForm } from "@/components/b2b/login-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/account/login",
  title: "Sign in to your company account",
  description: "Sign in to manage your Tenify for business company account.",
});

export default function AccountLoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-10 md:py-16">
      <h1 className="font-display text-[clamp(28px,5vw,36px)] font-black tracking-[-0.03em] text-navy-900">
        Sign in
      </h1>
      <p className="mt-2 text-[15px] text-neutral-600">
        Manage your team, company logo, and seats.
      </p>
      <div className="mt-8 rounded-[24px] border border-neutral-200 bg-panel-grey/50 p-6">
        <Suspense fallback={<p className="text-sm text-neutral-600">Loading…</p>}>
          <B2BLoginForm />
        </Suspense>
      </div>
    </main>
  );
}
