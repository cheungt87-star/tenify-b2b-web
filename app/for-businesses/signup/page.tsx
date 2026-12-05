import type { Metadata } from "next";
import { B2BSignupForm } from "@/components/b2b/signup-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/for-businesses/signup",
  title: "Sign up for Tenify for business",
  description:
    "Create a company account for your agency or property management team. Seats, branded reports, and team invites.",
});

export default function B2BSignupPage() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col px-4 py-6 md:py-10">
      <B2BSignupForm />
    </main>
  );
}
