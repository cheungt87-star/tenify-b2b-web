import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { LegalPage } from "@/components/legal-page";
import { privacyPolicy } from "@/lib/legal/privacy-policy";
import { breadcrumbList, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "What Tenify collects, how it is used, who sees it and how to delete it.",
  path: "/privacy",
});

export default function PrivacyPage() {
  const privacySchema = graph(
    breadcrumbList([
      { name: "Home", path: "/" },
      { name: "Privacy Policy", path: "/privacy" },
    ]),
  );

  return (
    <>
      <JsonLd data={privacySchema} />
      <LegalPage title="Privacy Policy" markdown={privacyPolicy} />
    </>
  );
}
