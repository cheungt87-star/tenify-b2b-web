import type { Metadata } from "next";
import Link from "next/link";
import { PUBLISHED_GUIDES, guidePath } from "@/content/guides";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbList, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Guides | Move-in checklists and property condition reports",
  description:
    "Practical guides for UAE tenants: move-in inspection checklists, property condition reports and how to document your rental.",
  path: "/guides",
  absoluteTitle: true,
});

export default function GuidesHubPage() {
  const schema = graph(
    breadcrumbList([
      { name: "Home", path: "/" },
      { name: "Guides", path: "/guides" },
    ]),
  );

  return (
    <main className="flex-1 bg-true-white">
      <JsonLd data={schema} />
      <section className="mx-auto max-w-[900px] px-5 pt-14 pb-20 sm:px-10 md:pt-20 md:pb-28">
        <p className="eyebrow">Guides</p>
        <h1 className="mt-4 text-[clamp(40px,6vw,64px)] leading-[1.05] font-black tracking-[-0.035em] text-navy-900">
          Move-in checklists and condition reports
        </h1>
        <p className="body-lg mt-5 max-w-[60ch]">
          Clear, practical guides for tenants documenting a UAE rental. Start
          with the move-in checklist, then see a{" "}
          <Link href="/sample-report" className="font-semibold text-brand underline">
            sample property condition report
          </Link>
          .
        </p>

        <ul className="mt-12 flex flex-col gap-5">
          {PUBLISHED_GUIDES.map((guide) => (
            <li key={guide.slug}>
              <Link
                href={guidePath(guide.slug)}
                className="block rounded-[20px] border border-neutral-200 bg-true-white px-6 py-6 transition-colors hover:border-brand/40 hover:bg-brand-soft/40 md:px-7"
              >
                <h2 className="text-[clamp(20px,2vw,24px)] font-bold tracking-[-0.02em] text-navy-900">
                  {guide.title}
                </h2>
                <p className="mt-2 text-[16px] leading-[1.5] text-label-2">
                  {guide.summary}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
