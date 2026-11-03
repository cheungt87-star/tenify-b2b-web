import Link from "next/link";
import type { ReactNode } from "react";
import type { GuideMeta } from "@/content/guides";
import { GuideAppCta } from "@/components/guides/guide-cta";

const DISCLAIMER =
  "Guidance is illustrative, please refer to official sources for the latest rules.";

type GuideLayoutProps = {
  guide: GuideMeta;
  children: ReactNode;
};

export function GuideLayout({ guide, children }: GuideLayoutProps) {
  const published = formatDate(guide.datePublished);
  const updated = formatDate(guide.dateModified);

  return (
    <article className="mx-auto max-w-[760px] px-5 pt-14 pb-20 sm:px-10 md:pt-20 md:pb-28">
      <nav aria-label="Breadcrumb" className="text-[14px] text-label-2">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="underline-offset-2 hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/guides" className="underline-offset-2 hover:underline">
              Guides
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-navy-900" aria-current="page">
            {guide.title}
          </li>
        </ol>
      </nav>

      <header className="mt-8">
        <p className="eyebrow">Guide</p>
        <h1 className="mt-4 text-[clamp(36px,5vw,56px)] leading-[1.05] font-black tracking-[-0.03em] text-navy-900">
          {guide.title}
        </h1>
        <p className="mt-4 text-[15px] leading-[1.5] text-label-2">
          By Tenify team
          <span aria-hidden="true"> · </span>
          Published {published}
          {guide.dateModified !== guide.datePublished ? (
            <>
              <span aria-hidden="true"> · </span>
              Updated {updated}
            </>
          ) : null}
        </p>
        <p className="mt-3 text-[14px] leading-[1.5] text-label-3 italic">{DISCLAIMER}</p>
      </header>

      <div className="guide-prose mt-10 space-y-6 text-[17px] leading-[1.65] text-navy-900 [&_h2]:mt-12 [&_h2]:text-[clamp(24px,2.6vw,32px)] [&_h2]:font-bold [&_h2]:tracking-[-0.02em] [&_h2]:text-navy-900 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_table]:w-full [&_table]:border-collapse [&_th]:border-b [&_th]:border-neutral-200 [&_th]:py-3 [&_th]:text-left [&_th]:text-[14px] [&_th]:font-bold [&_th]:text-label-2 [&_td]:border-b [&_td]:border-neutral-100 [&_td]:py-3 [&_td]:align-top [&_td]:text-[15px]">
        {children}
      </div>

      <GuideAppCta />
    </article>
  );
}

function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
