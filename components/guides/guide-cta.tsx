import Link from "next/link";
import { DownloadButton } from "@/components/home/download-button";

/** Inline CTA pointing at the gated sample report. */
export function GuideSampleCta() {
  return (
    <aside className="my-10 rounded-[24px] bg-brand-soft px-6 py-7 md:px-8 md:py-8">
      <h2 className="text-[clamp(22px,2.2vw,28px)] font-bold tracking-[-0.02em] text-navy-900">
        See a finished property condition report
      </h2>
      <p className="mt-2 max-w-[54ch] text-[16px] leading-[1.5] text-label-2">
        Preview the room-by-room PDF Tenify builds, then download the sample.
      </p>
      <Link
        href="/sample-report"
        className="btn-primary mt-5 inline-flex w-full justify-center sm:w-auto"
      >
        View sample report
      </Link>
    </aside>
  );
}

/** End-of-guide app CTA. */
export function GuideAppCta() {
  return (
    <aside className="mt-12 rounded-[24px] bg-navy-900 px-6 py-8 text-true-white md:px-8">
      <h2 className="text-[clamp(22px,2.2vw,28px)] font-bold tracking-[-0.02em]">
        Record your rental on iPhone
      </h2>
      <p className="mt-2 max-w-[54ch] text-[16px] leading-[1.5] text-white/80">
        Tenify walks you room by room, stores photos with each item and builds a
        shareable PDF. Free until the end of 2026.
      </p>
      <div className="mt-5">
        <DownloadButton className="btn-primary" label="Download for iPhone" />
      </div>
    </aside>
  );
}
