import type { Metadata } from "next";
import { HelpFaq } from "@/components/help/help-faq";
import { JsonLd } from "@/components/JsonLd";
import { getAllFAQs } from "@/lib/faq-data";
import { breadcrumbList, faqPage, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { SUPPORT_EMAIL } from "@/lib/site-config";

export const metadata: Metadata = pageMetadata({
  title: "Tenify Help: Inspections, Reports, Account and Payments",
  description:
    "Answers about Tenify inspections, property condition reports, your account, payments and privacy. Contact support any time.",
  path: "/help",
  absoluteTitle: true,
});

const shell = "mx-auto max-w-[1200px] px-5 sm:px-10";

export default function HelpPage() {
  const helpSchema = graph(
    faqPage(getAllFAQs()),
    breadcrumbList([
      { name: "Home", path: "/" },
      { name: "Help", path: "/help" },
    ]),
  );

  return (
    <main className="flex-1 bg-true-white">
      <JsonLd data={helpSchema} />
      <section className={`${shell} pt-14 pb-12 md:pt-24 md:pb-20`}>
        <p className="eyebrow">Help &amp; Support</p>
        <h1 className="mt-4 text-[clamp(46px,7vw,88px)] leading-none font-black tracking-[-0.035em] text-navy-900">
          How can we <span className="text-brand">help?</span>
        </h1>
        <p className="mt-5 max-w-[520px] text-[clamp(18px,2vw,22px)] leading-[1.4] font-bold text-navy-900">
          Find quick answers below, or email us and a real person will get back to you.
        </p>
        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="btn-primary mt-8 w-full sm:w-auto"
        >
          Email {SUPPORT_EMAIL}
        </a>
      </section>

      <section className={`${shell} pb-20 md:pb-28`}>
        <HelpFaq />
      </section>
    </main>
  );
}
