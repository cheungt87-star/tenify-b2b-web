"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ReportPreview } from "@/components/b2b/report-preview";
import {
  LOGO_MAX_BYTES,
  LOGO_MIN_WIDTH,
  readImageWidth,
} from "@/lib/logo-constants";

type Props = {
  isAdmin: boolean;
  companyName: string;
  logoUrl: string | null;
};

export function CompanyProfileCard({ isAdmin, companyName, logoUrl }: Props) {
  const router = useRouter();
  const baseId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(logoUrl);
  const [name, setName] = useState(companyName);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(companyName);
  const [nameError, setNameError] = useState("");
  const [logoError, setLogoError] = useState("");
  const [busy, setBusy] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    setPreview(logoUrl);
  }, [logoUrl]);

  useEffect(() => {
    setName(companyName);
    setNameDraft(companyName);
  }, [companyName]);

  async function onPickLogo(file: File | null) {
    if (!isAdmin || !file) return;
    setLogoError("");

    const allowed = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml"];
    if (!allowed.includes(file.type)) {
      setLogoError("Use a PNG, JPG, or SVG image.");
      return;
    }
    if (file.size > LOGO_MAX_BYTES) {
      setLogoError("Logo must be 2 MB or smaller.");
      return;
    }
    if (file.type !== "image/svg+xml") {
      const width = await readImageWidth(file);
      if (width != null && width < LOGO_MIN_WIDTH) {
        setLogoError(`Logo must be at least ${LOGO_MIN_WIDTH} px wide.`);
        return;
      }
    }

    setBusy(true);
    try {
      const form = new FormData();
      form.set("logo", file);
      const response = await fetch("/api/b2b/logo", { method: "PUT", body: form });
      const data = (await response.json()) as { error?: string; logoUrl?: string };
      if (!response.ok) {
        setLogoError(data.error || "Could not upload logo.");
        return;
      }
      setPreview(data.logoUrl ?? null);
      router.refresh();
    } catch {
      setLogoError("Check your connection and try again.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function saveName() {
    if (!isAdmin) return;
    const next = nameDraft.trim();
    if (!next) {
      setNameError("Company name is required.");
      return;
    }
    setBusy(true);
    setNameError("");
    try {
      const response = await fetch("/api/b2b/company", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: next }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setNameError(data.error || "Could not update name.");
        return;
      }
      setName(next);
      setEditingName(false);
      router.refresh();
    } catch {
      setNameError("Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function cancelName() {
    setNameDraft(name);
    setNameError("");
    setEditingName(false);
  }

  return (
    <section id="company-profile" className="scroll-mt-4 rounded-[24px] border border-neutral-200 bg-true-white p-6 max-[760px]:p-[18px]">
      <h2 className="text-lg font-extrabold tracking-tight text-navy-900">Company profile</h2>
      <p className="mt-1 text-sm leading-snug text-neutral-600">
        Your logo appears at the top of every report your team creates.
      </p>

      <div className="mt-5 grid grid-cols-1 items-start gap-6 md:grid-cols-[1.25fr_1fr]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-extrabold text-navy-900">Logo</span>
            {!preview ? (
              <span className="rounded-full bg-[#fbe7e7] px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-[#b42b2b] uppercase">
                Required
              </span>
            ) : null}
          </div>
          <div
            className={`mt-2 flex flex-wrap items-center gap-3.5 rounded-[20px] border border-dashed border-neutral-300 bg-panel-grey p-3.5 ${
              logoError ? "border-danger bg-[#fbe7e7]" : ""
            }`}
          >
            <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-true-white text-[11px] font-semibold text-neutral-500">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="max-h-full max-w-full object-contain" />
              ) : (
                "No logo"
              )}
            </div>
            <div className="min-w-0 flex-1">
              <button
                type="button"
                disabled={!isAdmin || busy}
                onClick={() => fileRef.current?.click()}
                className="btn-primary min-h-9 px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
              >
                {preview ? "Replace logo" : "Upload logo"}
              </button>
              <p className="mt-2 text-[12.5px] text-neutral-600">
                PNG, JPG or SVG. Max 2 MB, min 400 px wide.
              </p>
            </div>
          </div>
          <input
            ref={fileRef}
            id={`${baseId}-logo`}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml"
            hidden
            onChange={(e) => void onPickLogo(e.target.files?.[0] ?? null)}
          />
          {logoError ? (
            <p className="mt-1.5 text-[13px] font-semibold text-danger" role="alert">
              {logoError}
            </p>
          ) : null}
          {!preview ? (
            <p className="mt-2 text-[13.5px] text-[#8a6a1f]">
              {isAdmin
                ? "Reports can't be created until you add a logo."
                : "Your admin needs to add the company logo before reports can be created."}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`${baseId}-name`} className="text-sm font-bold text-navy-900">
            Company name
          </label>
          {!editingName ? (
            <div className="mt-2 flex h-12 items-center gap-2.5 rounded-xl border border-neutral-200 bg-panel-grey py-0 pr-2 pl-4 text-neutral-600">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="3" y="7" width="10" height="7" rx="2" stroke="currentColor" strokeWidth="1.6" />
                <path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              <span className="min-w-0 flex-1 truncate text-[15px] font-bold text-navy-900">
                {name}
              </span>
              <button
                type="button"
                disabled={!isAdmin || busy}
                aria-label="Edit company name"
                onClick={() => {
                  setNameDraft(name);
                  setEditingName(true);
                }}
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] text-navy-900 hover:bg-[#e4eae8] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M2.5 13.5l.7-3L11 2.7a1.4 1.4 0 012 2L5.5 12.8l-3 .7z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          ) : (
            <div className="mt-2">
              <input
                id={`${baseId}-name`}
                value={nameDraft}
                autoFocus
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void saveName();
                  }
                  if (e.key === "Escape") cancelName();
                }}
                className="h-12 w-full rounded-xl border border-neutral-300 bg-true-white px-4 text-[15px] font-semibold text-navy-900 outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
              />
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void saveName()}
                  className="btn-primary min-h-9 px-4 text-sm"
                >
                  Save
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={cancelName}
                  className="min-h-9 rounded-full border border-neutral-300 px-4 text-sm font-bold text-navy-900 hover:bg-neutral-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          {nameError ? (
            <p className="mt-1.5 text-[13px] font-semibold text-danger" role="alert">
              {nameError}
            </p>
          ) : null}
        </div>
      </div>

      <button
        type="button"
        className="mt-4 inline-flex items-center gap-2 border-0 bg-transparent p-1.5 pl-0 text-[15px] font-extrabold text-navy-900"
        aria-expanded={previewOpen}
        onClick={() => setPreviewOpen((o) => !o)}
      >
        {previewOpen ? "Hide report preview" : "See report preview"}
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className={previewOpen ? "rotate-180" : ""}
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {previewOpen ? <ReportPreview logoUrl={preview} /> : null}
    </section>
  );
}
