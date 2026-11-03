import type { Metadata } from "next";
import Link from "next/link";
import { GatedReportPreview } from "@/components/home/gated-report-preview";
import { SampleReportForm } from "@/components/home/sample-report-form";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbList, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Sample Property Condition Report | Tenify UAE",
  description:
    "Preview a Tenify property condition report sample for UAE rentals. See the room-by-room format, ratings and photos, then download the PDF.",
  path: "/sample-report",
  absoluteTitle: true,
});

const REPORT_INSIDE = [
  {
    title: "Cover and declaration",
    description: "Inspector, address and date up front, with a signed accuracy declaration.",
  },
  {
    title: "Room by room",
    description: "A clear section for each room in the home.",
  },
  {
    title: "Items rated and photographed",
    description: "Every item gets a condition rating. Faults come with photos.",
  },
  {
    title: "One shareable PDF",
    description: "A dated record both tenant and landlord can keep and share.",
  },
] as const;

const shell = "mx-auto max-w-[1200px] px-5 sm:px-10";

export default function SampleReportPage() {
  const schema = graph(
    breadcrumbList([
      { name: "Home", path: "/" },
      { name: "Sample report", path: "/sample-report" },
    ]),
  );

  return (
    <main className="flex-1 bg-true-white">
      <JsonLd data={schema} />

      <section className={`${shell} pt-14 pb-10 md:pt-20 md:pb-14`}>
        <p className="eyebrow">Sample report</p>
        <h1 className="mt-4 max-w-[18ch] text-[clamp(40px,6vw,72px)] leading-[1.02] font-black tracking-[-0.035em] text-navy-900">
          Property condition report sample for UAE rentals
        </h1>
        <p className="body-lg mt-5 max-w-[640px]">
          See the exact format Tenify produces: rooms, ratings, photos and a
          dated PDF you can share. Leave your details to unlock the full sample.
          Free on iPhone until the end of 2026.
        </p>
      </section>

      <section className={`${shell} pb-16 md:pb-24`}>
        <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-start lg:gap-10">
          <div className="rounded-[28px] bg-brand-soft p-7 md:rounded-[40px] md:p-9">
            <h2 className="text-[clamp(22px,2vw,28px)] leading-[1.2] font-bold tracking-[-0.01em] text-navy-900">
              What&apos;s inside the sample
            </h2>
            <ul className="mt-5 flex flex-col gap-4">
              {REPORT_INSIDE.map((item) => (
                <li key={item.title}>
                  <div className="text-[16px] leading-[1.4] font-bold text-navy-900 md:text-[17px]">
                    {item.title}
                  </div>
                  <p className="mt-0.5 text-[14px] leading-[1.45] text-label-2 md:text-[15px]">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[14px] leading-[1.5] text-label-2">
              Prefer the short version?{" "}
              <Link href="/#sample-report" className="font-semibold text-brand underline">
                Preview on the home page
              </Link>
              , or read our{" "}
              <Link
                href="/guides/move-in-inspection-checklist-uae"
                className="font-semibold text-brand underline"
              >
                move-in inspection checklist
              </Link>
              .
            </p>
          </div>

          <div className="overflow-hidden rounded-[28px] bg-brand text-true-white md:rounded-[40px]">
            <div className="px-6 pt-6 sm:px-9 sm:pt-9">
              <h2 className="text-[clamp(22px,2vw,30px)] leading-[1.2] font-bold tracking-[-0.01em]">
                Unlock the full PDF
              </h2>
              <p className="mt-2 text-[15px] leading-[1.5] text-brand-soft md:text-[16px]">
                Name, email and role. Takes a few seconds.
              </p>
              <div className="mt-5 rounded-[20px] bg-true-white p-4 text-navy-900 sm:p-5">
                <SampleReportForm variant="modal" source="sample_report_page" />
              </div>
            </div>
            <div className="relative w-full px-2 pt-6 pb-0 sm:px-4">
              <GatedReportPreview />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
