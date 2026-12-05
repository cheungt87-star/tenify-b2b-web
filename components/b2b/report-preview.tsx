"use client";

type Props = {
  logoUrl: string | null;
};

function LogoSlot({
  logoUrl,
  className,
}: {
  logoUrl: string | null;
  className: string;
}) {
  return (
    <div className={`absolute flex items-center justify-center ${className}`}>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl}
          alt=""
          className="max-h-full max-w-full object-contain"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center rounded-[2px] border border-dashed border-neutral-300 text-[clamp(3.5px,0.7vw,5px)] font-bold text-neutral-500">
          Your logo
        </span>
      )}
    </div>
  );
}

function Sheet({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative aspect-[210/297] w-full overflow-hidden rounded border border-neutral-200 bg-true-white shadow-[0_8px_20px_-12px_rgba(15,31,46,0.35)]">
      {children}
    </div>
  );
}

/** Mini pages matching the sample report layout — cover, footer, closing. */
export function ReportPreview({ logoUrl }: Props) {
  return (
    <div>
      <div className="mt-2.5 grid grid-cols-1 gap-3.5 max-[760px]:mx-auto max-[760px]:max-w-[260px] sm:grid-cols-3">
        <figure>
          <Sheet>
            <div className="absolute inset-x-0 top-0 h-[24%] bg-[#2b3743]">
              <span className="absolute top-[13%] left-[6%] h-[1.4px] w-[20%] bg-true-white/90" />
              <span className="absolute top-[13%] right-[6%] h-[1.4px] w-[14%] bg-true-white/90" />
              <b className="absolute top-[52%] left-[6%] text-[clamp(6px,1.5vw,10px)] font-extrabold tracking-tight text-true-white">
                Property condition report
              </b>
            </div>
            <div className="absolute top-[30%] right-[6%] left-[6%] h-[17%] rounded-[3px] border border-[#dfe6e4] bg-[#f6f9f8]" />
            <div className="absolute top-[49%] right-[6%] left-[6%] h-[11%] rounded-[3px] border border-[#dfe6e4] bg-[#f6f9f8]" />
            <div className="absolute top-[62%] right-[6%] left-[6%] h-[15%] rounded-[3px] border border-[#dfe6e4] bg-[#f6f9f8]" />
            <LogoSlot
              logoUrl={logoUrl}
              className="right-[6.5%] bottom-[3%] h-[5.5%] w-[19%] justify-end"
            />
          </Sheet>
          <figcaption className="mt-2 text-center text-[12.5px] font-bold text-neutral-600">
            Cover
          </figcaption>
        </figure>

        <figure>
          <Sheet>
            <div className="absolute inset-x-0 top-0 h-[13%] bg-[#2b3743]">
              <span className="absolute top-[13%] left-[6%] h-[1.4px] w-[20%] bg-true-white/90" />
              <span className="absolute top-[13%] right-[6%] h-[1.4px] w-[14%] bg-true-white/90" />
              <b className="absolute top-[62%] left-[6%] text-[clamp(6px,1.5vw,10px)] font-extrabold tracking-tight text-true-white">
                Executive summary
              </b>
            </div>
            <div className="absolute top-[17%] right-[6%] left-[6%] h-[9%] rounded-[3px] border border-[#dfe6e4] bg-[#f6f9f8]" />
            <div className="absolute top-[29%] right-[6%] left-[6%] h-[34%] rounded-[3px] border border-[#dfe6e4] bg-[#f6f9f8]" />
            <div className="absolute top-[66%] right-[6%] left-[6%] h-[20%] rounded-[3px] border border-[#dfe6e4] bg-[#f6f9f8]" />
            <i className="absolute right-[6%] bottom-[7.5%] left-[6%] h-[1.5px] bg-[#2b3743]" />
            <span className="absolute bottom-[3.4%] left-[6%] text-[clamp(4px,0.8vw,6px)] font-bold text-[#2b3743]">
              Page 5 of 15
            </span>
            <LogoSlot
              logoUrl={logoUrl}
              className="right-[6%] bottom-[2.6%] h-[3.8%] w-[12%] justify-end"
            />
          </Sheet>
          <figcaption className="mt-2 text-center text-[12.5px] font-bold text-neutral-600">
            Every page footer
          </figcaption>
        </figure>

        <figure>
          <Sheet>
            <div className="absolute inset-x-0 top-0 h-[13%] bg-[#2b3743]">
              <span className="absolute top-[13%] left-[6%] h-[1.4px] w-[20%] bg-true-white/90" />
              <span className="absolute top-[13%] right-[6%] h-[1.4px] w-[14%] bg-true-white/90" />
              <b className="absolute top-[62%] left-[6%] text-[clamp(6px,1.5vw,10px)] font-extrabold tracking-tight text-true-white">
                Inspection report complete
              </b>
            </div>
            <LogoSlot
              logoUrl={logoUrl}
              className="top-[44%] left-1/2 h-[18%] w-[44%] -translate-x-1/2"
            />
            <i className="absolute top-[67%] right-[25%] left-[25%] h-[1.5px] bg-[#dfe6e4]" />
            <i className="absolute right-[6%] bottom-[7.5%] left-[6%] h-[1.5px] bg-[#2b3743]" />
            <span className="absolute bottom-[3.4%] left-[6%] text-[clamp(4px,0.8vw,6px)] font-bold text-[#2b3743]">
              Page 15 of 15
            </span>
            <LogoSlot
              logoUrl={logoUrl}
              className="right-[6%] bottom-[2.6%] h-[3.8%] w-[12%] justify-end"
            />
          </Sheet>
          <figcaption className="mt-2 text-center text-[12.5px] font-bold text-neutral-600">
            Closing page
          </figcaption>
        </figure>
      </div>
      <p className="mt-2.5 text-[13px] text-neutral-600">
        Your logo replaces the Tenify logo on every page. Tenify is not shown on
        white-labelled reports.
      </p>
    </div>
  );
}
