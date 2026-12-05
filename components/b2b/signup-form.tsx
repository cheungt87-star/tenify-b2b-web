"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { OtpInput } from "@/components/b2b/otp-input";
import { PasswordFields } from "@/components/b2b/password-field";
import { SelectField } from "@/components/b2b/select-field";
import { DirhamSign } from "@/components/home/dirham-sign";
import {
  BUSINESS_TYPES,
  BUSINESS_TYPE_OTHER_MAX,
  type BusinessType,
  validateBusinessType,
} from "@/lib/business-type";
import { fieldClass, fieldErrorClass, fieldWarnClass } from "@/lib/field-class";
import { FREE_MAIL_WARNING, isFreeMailDomain } from "@/lib/free-mail";
import { passwordError, validatePassword } from "@/lib/password";
import {
  DEFAULT_DIAL_CODE,
  DIAL_CODES,
  normalizeNationalNumber,
  toE164,
} from "@/lib/phone";
import { resolvePlan } from "@/lib/plans";
import { FREE_OFFER_VALID_THROUGH, PRIVACY_URL, TERMS_URL } from "@/lib/site-config";
import { EMAIL_PATTERN } from "@/lib/validation";

const STEP_NAMES = ["Company", "About you", "Verify", "Password"] as const;

const BUSINESS_OPTIONS = [
  { value: "", label: "Select one", muted: true },
  ...BUSINESS_TYPES.map((t) => ({ value: t.value, label: t.label })),
];

const DIAL_OPTIONS = DIAL_CODES.map((d) => ({ value: d.value, label: d.label }));

function formatFreeUntil(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00`);
  if (!Number.isFinite(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type FieldErrors = Record<string, string>;

export function B2BSignupForm() {
  const baseId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [step, setStep] = useState(1);
  const [companyName, setCompanyName] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType | "">("");
  const [businessTypeOther, setBusinessTypeOther] = useState("");
  const [seatCount, setSeatCount] = useState(5);
  const [fullName, setFullName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [email, setEmail] = useState("");
  const [dialCode, setDialCode] = useState(DEFAULT_DIAL_CODE);
  const [nationalNumber, setNationalNumber] = useState("");
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [emailWarn, setEmailWarn] = useState("");
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [proof, setProof] = useState("");
  const [otpHint, setOtpHint] = useState<"good" | "">("");

  const freeUntil = formatFreeUntil(FREE_OFFER_VALID_THROUGH);
  const companyDisplay = companyName.trim() || "your company";
  const firstName = fullName.trim().split(/\s+/)[0] || "there";

  let plan = null as ReturnType<typeof resolvePlan> | null;
  try {
    plan = resolvePlan(seatCount);
  } catch {
    plan = null;
  }
  const isCustom = Boolean(plan?.isCustom);

  useEffect(() => {
    if (step <= 5) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [step]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);

  function clearError(key: string) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function focusFirstInvalid(nextErrors: FieldErrors, order: string[]) {
    for (const key of order) {
      if (!nextErrors[key]) continue;
      const el = document.getElementById(`${baseId}-${key}`);
      if (el) {
        el.focus();
        return;
      }
      // Select triggers use -btn suffix
      const btn = document.getElementById(`${baseId}-${key}-btn`);
      if (btn) {
        btn.focus();
        return;
      }
    }
  }

  function validateStep1(): FieldErrors {
    const next: FieldErrors = {};
    if (!companyName.trim()) next.company = "Enter your company name.";
    const typeErr = validateBusinessType(businessType, businessTypeOther);
    if (typeErr) {
      if (!businessType) next.businessType = typeErr;
      else if (businessType === "other") next.businessOther = typeErr;
      else next.businessType = typeErr;
    }
    if (isCustom) {
      next.seats = "For 11+ users, email hello@tenify.ae — self-serve covers up to 10.";
    }
    return next;
  }

  function validateStep2(): FieldErrors {
    const next: FieldErrors = {};
    if (!fullName.trim()) next.name = "Enter your full name.";
    if (!jobTitle.trim()) next.role = "Enter your job title.";
    const em = email.trim();
    if (!em) next.email = "Enter your work email.";
    else if (!EMAIL_PATTERN.test(em)) next.email = "This email looks incomplete.";
    if (!toE164(dialCode, nationalNumber)) {
      next.phone = "Enter a valid phone number.";
    }
    return next;
  }

  function validateStep3(): FieldErrors {
    const next: FieldErrors = {};
    if (otp.join("").length !== 6) next.otp = "Enter all 6 digits.";
    return next;
  }

  function validateStep4(): FieldErrors {
    const next: FieldErrors = {};
    const problem = passwordError(password, confirmPassword);
    if (problem) {
      if (!validatePassword(password).allMet) next.password = problem;
      else if (!confirmPassword) next.confirm = "Re-enter your password.";
      else next.confirm = "Passwords don’t match.";
    }
    return next;
  }

  async function sendCode(): Promise<boolean> {
    setSending(true);
    setFormError("");
    try {
      const response = await fetch("/api/b2b/signup/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        if (response.status === 409) {
          setErrors((prev) => ({
            ...prev,
            email: data.error || "That email already has an account. Sign in instead.",
          }));
          focusFirstInvalid({ email: "x" }, ["email"]);
        } else {
          setFormError(data.error || "Could not send the code. Please try again.");
        }
        return false;
      }
      setResendIn(30);
      setOtp(["", "", "", "", "", ""]);
      setOtpHint("");
      return true;
    } catch {
      setFormError("We couldn't send that. Check your connection and try again.");
      return false;
    } finally {
      setSending(false);
    }
  }

  async function verifyCode(): Promise<boolean> {
    setSending(true);
    setFormError("");
    try {
      const response = await fetch("/api/b2b/signup/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), code: otp.join("") }),
      });
      const data = (await response.json()) as { error?: string; proof?: string };
      if (!response.ok || !data.proof) {
        setErrors({ otp: data.error || "That code is invalid or has expired." });
        return false;
      }
      setProof(data.proof);
      setVerifiedEmail(email.trim());
      return true;
    } catch {
      setFormError("We couldn't verify that. Check your connection and try again.");
      return false;
    } finally {
      setSending(false);
    }
  }

  async function createAccount(): Promise<boolean> {
    setSending(true);
    setFormError("");
    try {
      const phone = toE164(dialCode, nationalNumber);
      const response = await fetch("/api/b2b/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: companyName.trim(),
          business_type: businessType,
          business_type_other: businessType === "other" ? businessTypeOther.trim() : "",
          full_name: fullName.trim(),
          job_title: jobTitle.trim(),
          dial_code: dialCode,
          national_number: nationalNumber,
          phone,
          email: email.trim(),
          password,
          password_confirm: confirmPassword,
          seat_count: seatCount,
          proof,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        created?: boolean;
        ok?: boolean;
      };
      if (!response.ok) {
        if (data.created) {
          setStep(5);
          return true;
        }
        if (response.status === 409) {
          setStep(2);
          setErrors({
            email: data.error || "That email already has an account. Sign in instead.",
          });
          return false;
        }
        setFormError(data.error || "Could not create your account.");
        return false;
      }
      return true;
    } catch {
      setFormError("We couldn't save that. Check your connection and try again.");
      return false;
    } finally {
      setSending(false);
    }
  }

  async function goTo(next: number) {
    setErrors({});
    setFormError("");
    setStep(next);
  }

  async function advance() {
    if (sending || step > 4) return;

    if (step === 1) {
      const nextErrors = validateStep1();
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) {
        focusFirstInvalid(nextErrors, ["company", "businessType", "businessOther", "seats"]);
        return;
      }
      await goTo(2);
      return;
    }

    if (step === 2) {
      const nextErrors = validateStep2();
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) {
        focusFirstInvalid(nextErrors, ["name", "role", "email", "phone"]);
        return;
      }
      const trimmed = email.trim();
      if (proof && verifiedEmail && verifiedEmail === trimmed) {
        await goTo(4);
        return;
      }
      if (verifiedEmail && verifiedEmail !== trimmed) {
        setProof("");
        setVerifiedEmail("");
      }
      const ok = await sendCode();
      if (ok) await goTo(3);
      return;
    }

    if (step === 3) {
      const nextErrors = validateStep3();
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) {
        document.querySelector<HTMLInputElement>(`#${CSS.escape(baseId)}-otp input`)?.focus();
        return;
      }
      const ok = await verifyCode();
      if (ok) await goTo(4);
      return;
    }

    if (step === 4) {
      const nextErrors = validateStep4();
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) {
        focusFirstInvalid(nextErrors, ["password", "confirm"]);
        return;
      }
      const ok = await createAccount();
      if (ok) await goTo(5);
    }
  }

  function onBack() {
    if (step === 4) {
      void goTo(2);
      return;
    }
    if (step > 1 && step < 5) void goTo(step - 1);
  }

  function onCardKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter") return;
    const target = event.target as HTMLElement;
    if (target.tagName === "TEXTAREA") return;
    if (target.tagName === "BUTTON" && (target as HTMLButtonElement).type === "button") {
      // Let buttons handle their own activation except plain inputs advancing
      if (target.getAttribute("aria-haspopup") === "listbox") return;
    }
    if (target.tagName === "INPUT") {
      event.preventDefault();
      void advance();
    }
  }

  async function onResend() {
    if (resendIn > 0 || sending) return;
    const ok = await sendCode();
    if (ok) {
      setOtpHint("good");
      setErrors({});
      window.setTimeout(() => setOtpHint(""), 2500);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void advance();
  }

  const ctaLabel =
    step === 2 ? "Verify email" : step === 4 ? "Create account" : "Continue";

  const sparse = step >= 3;
  const cardPad = sparse
    ? "gap-6 p-8 [@media(max-height:800px)]:gap-3.5 [@media(max-height:800px)]:p-6"
    : "gap-5 p-8 [@media(max-height:800px)]:gap-3.5 [@media(max-height:800px)]:p-6";

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col gap-3">
      <div
        className={`signup-card flex flex-col rounded-[28px] border border-neutral-200 bg-true-white ${cardPad}`}
        data-step={step}
        onKeyDown={onCardKeyDown}
      >
        {step <= 4 ? (
          <div className="flex flex-col gap-2.5 [@media(max-height:800px)]:gap-1.5">
            <div className="flex min-h-5 items-center justify-between text-[13px] font-semibold text-label-2">
              <button
                type="button"
                className={`rounded-md text-[13px] font-bold text-navy-900 ${
                  step > 1 ? "visible" : "invisible"
                }`}
                onClick={onBack}
                tabIndex={step > 1 ? 0 : -1}
              >
                ← Back
              </button>
              <span>
                Step <span className="font-extrabold text-navy-900">{Math.min(step, 4)}</span> of
                4 · {STEP_NAMES[Math.min(step, 4) - 1]}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1" aria-hidden>
              {STEP_NAMES.map((_, i) => (
                <i
                  key={STEP_NAMES[i]}
                  className={`h-1 rounded-sm ${
                    i < step ? "bg-brand" : "bg-neutral-200"
                  }`}
                />
              ))}
            </div>
          </div>
        ) : null}

        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-[inherit]">
          {step === 1 ? (
            <div className="flex flex-col gap-[inherit] motion-safe:animate-[signup-rise_0.25s_ease_both]">
              <div>
                <h1
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-2xl leading-[30px] font-extrabold tracking-[-0.01em] text-navy-900 outline-none [@media(max-height:800px)]:text-[22px]"
                >
                  Tell us about your company
                </h1>
                <p className="mt-1.5 text-sm text-label-2 [@media(max-height:800px)]:hidden">
                  We&apos;ll use this to set up your team account.
                </p>
              </div>

              <div className="flex flex-col gap-4 [@media(max-height:800px)]:gap-3">
                <Field
                  id={`${baseId}-company`}
                  label="Company name"
                  value={companyName}
                  autoComplete="organization"
                  placeholder="Acme Property Management"
                  error={errors.company}
                  onChange={(v) => {
                    setCompanyName(v);
                    if (v.trim()) clearError("company");
                  }}
                />

                <SelectField
                  id={`${baseId}-businessType`}
                  label="Business type"
                  value={businessType}
                  options={BUSINESS_OPTIONS}
                  placeholder="Select one"
                  invalid={Boolean(errors.businessType)}
                  error={errors.businessType}
                  onChange={(v) => {
                    setBusinessType(v as BusinessType | "");
                    if (v) clearError("businessType");
                    if (v !== "other") {
                      setBusinessTypeOther("");
                      clearError("businessOther");
                    }
                  }}
                />

                {businessType === "other" ? (
                  <Field
                    id={`${baseId}-businessOther`}
                    label="Tell us what you do"
                    value={businessTypeOther}
                    maxLength={BUSINESS_TYPE_OTHER_MAX}
                    placeholder="e.g. Serviced apartments operator"
                    error={errors.businessOther}
                    onChange={(v) => {
                      setBusinessTypeOther(v);
                      if (v.trim()) clearError("businessOther");
                    }}
                  />
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-300 bg-true-white px-3.5 py-2.5">
                  <div id={`${baseId}-seats-label`} className="flex min-w-[200px] flex-1 flex-col">
                    <span className="text-sm font-bold text-navy-900">Team size</span>
                    <span className="text-[12.5px] font-medium text-label-2">
                      People who will run inspections
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-3"
                    role="group"
                    aria-labelledby={`${baseId}-seats-label`}
                  >
                    <button
                      type="button"
                      className="flex h-[34px] w-[34px] items-center justify-center rounded-xl border border-neutral-300 text-lg font-semibold text-navy-900 disabled:opacity-35"
                      aria-label="Remove one user"
                      disabled={seatCount <= 1}
                      onClick={() => setSeatCount((n) => Math.max(1, n - 1))}
                    >
                      −
                    </button>
                    <div className="min-w-14 text-center text-[15px] font-extrabold text-navy-900" aria-live="polite">
                      {seatCount} {seatCount === 1 ? "user" : "users"}
                    </div>
                    <button
                      type="button"
                      className="flex h-[34px] w-[34px] items-center justify-center rounded-xl border border-neutral-300 text-lg font-semibold text-navy-900 disabled:opacity-35"
                      aria-label="Add one user"
                      disabled={seatCount >= 20}
                      onClick={() => setSeatCount((n) => Math.min(20, n + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>
                {errors.seats ? (
                  <p className={fieldErrorClass} aria-live="polite">
                    {errors.seats}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl bg-panel-grey px-3.5 py-3">
                  <div className="flex flex-col gap-0.5">
                    <b className="text-sm font-extrabold text-navy-900">Free until {freeUntil}</b>
                    <span className="text-[13px] text-label-2">No card needed today.</span>
                  </div>
                  <div className="text-right">
                    {isCustom || !plan ? (
                      <strong className="text-lg font-extrabold text-navy-900">Talk to us</strong>
                    ) : (
                      <strong className="flex items-baseline justify-end text-lg font-extrabold tracking-tight text-navy-900">
                        <DirhamSign className="mr-[0.12em]" />
                        {plan.total.toLocaleString("en-US")}
                      </strong>
                    )}
                    <span className="block text-xs text-label-2">
                      {isCustom
                        ? "for 11+ users"
                        : `per month after, for ${seatCount} ${seatCount === 1 ? "user" : "users"}`}
                    </span>
                  </div>
                  <p className="w-full border-t border-neutral-300 pt-2 text-[12.5px] leading-snug text-label-2 [@media(max-height:760px)]:hidden">
                    Includes unlimited reports, your logo on every report, team access and WhatsApp
                    support. Over 10 users?{" "}
                    <a href="mailto:hello@tenify.ae" className="font-bold text-navy-900 underline">
                      email hello@tenify.ae
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="flex flex-col gap-[inherit] motion-safe:animate-[signup-rise_0.25s_ease_both]">
              <div>
                <h1
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-2xl leading-[30px] font-extrabold tracking-[-0.01em] text-navy-900 outline-none [@media(max-height:800px)]:text-[22px]"
                >
                  About you
                </h1>
                <p className="mt-1.5 text-sm text-label-2 [@media(max-height:800px)]:hidden">
                  You&apos;ll be the admin for {companyDisplay}. We&apos;ll send a code to your email
                  next.
                </p>
              </div>

              <div className="flex flex-col gap-4 [@media(max-height:800px)]:gap-3">
                <Field
                  id={`${baseId}-name`}
                  label="Full name"
                  value={fullName}
                  autoComplete="name"
                  placeholder="Jane Smith"
                  error={errors.name}
                  onChange={(v) => {
                    setFullName(v);
                    if (v.trim()) clearError("name");
                  }}
                />
                <Field
                  id={`${baseId}-role`}
                  label="Job title"
                  value={jobTitle}
                  autoComplete="organization-title"
                  placeholder="Operations Manager"
                  error={errors.role}
                  onChange={(v) => {
                    setJobTitle(v);
                    if (v.trim()) clearError("role");
                  }}
                />
                <div className="flex flex-col">
                  <label htmlFor={`${baseId}-email`} className="mb-1.5 text-sm font-bold text-navy-900">
                    Work email
                  </label>
                  <input
                    id={`${baseId}-email`}
                    type="email"
                    autoComplete="email"
                    placeholder="name@company.com"
                    value={email}
                    aria-invalid={errors.email ? true : undefined}
                    className={fieldClass}
                    onChange={(event) => {
                      const v = event.target.value;
                      setEmail(v);
                      const trimmed = v.trim();
                      if (EMAIL_PATTERN.test(trimmed)) {
                        clearError("email");
                        setEmailWarn(isFreeMailDomain(trimmed) ? FREE_MAIL_WARNING : "");
                      } else {
                        setEmailWarn("");
                      }
                    }}
                  />
                  {errors.email ? (
                    <p className={fieldErrorClass} aria-live="polite">
                      {errors.email}{" "}
                      {errors.email.toLowerCase().includes("sign in") ? (
                        <Link href="/account/login" className="underline">
                          Log in
                        </Link>
                      ) : null}
                    </p>
                  ) : emailWarn ? (
                    <p className={fieldWarnClass} aria-live="polite">
                      {emailWarn}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col">
                  <span className="mb-1.5 text-sm font-bold text-navy-900" id={`${baseId}-phone-label`}>
                    Phone number
                  </span>
                  <div className="flex gap-2" role="group" aria-labelledby={`${baseId}-phone-label`}>
                    <div className="w-[124px] shrink-0">
                      <SelectField
                        id={`${baseId}-dial`}
                        label="Country dialling code"
                        value={dialCode}
                        options={DIAL_OPTIONS}
                        compact
                        className="[&>label]:sr-only"
                        onChange={setDialCode}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <label htmlFor={`${baseId}-phone`} className="sr-only">
                        Phone number
                      </label>
                      <input
                        id={`${baseId}-phone`}
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel-national"
                        placeholder="50 123 4567"
                        value={nationalNumber}
                        aria-invalid={errors.phone ? true : undefined}
                        className={fieldClass}
                        onChange={(event) => {
                          setNationalNumber(event.target.value);
                          const national = normalizeNationalNumber(event.target.value);
                          if (/^\d{6,12}$/.test(national)) clearError("phone");
                        }}
                      />
                    </div>
                  </div>
                  {errors.phone ? (
                    <p className={fieldErrorClass} aria-live="polite">
                      {errors.phone}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="flex flex-col gap-[inherit] motion-safe:animate-[signup-rise_0.25s_ease_both]">
              <div>
                <h1
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-2xl leading-[30px] font-extrabold tracking-[-0.01em] text-navy-900 outline-none"
                >
                  Verify your email
                </h1>
                <p className="mt-2 text-sm text-label-2">
                  Enter the 6-digit code we sent to{" "}
                  <b className="font-extrabold text-navy-900">{email.trim() || "your work email"}</b>.
                </p>
              </div>
              <div id={`${baseId}-otp`}>
                <OtpInput
                  value={otp}
                  invalid={Boolean(errors.otp)}
                  onChange={(digits) => {
                    setOtp(digits);
                    clearError("otp");
                    setOtpHint("");
                  }}
                />
                {errors.otp ? (
                  <p className={fieldErrorClass} aria-live="polite">
                    {errors.otp}
                  </p>
                ) : otpHint === "good" ? (
                  <p className="mt-1 text-[13px] font-semibold text-success" aria-live="polite">
                    New code sent.
                  </p>
                ) : null}
              </div>
              <p className="text-[13px] leading-snug text-label-2">
                {resendIn > 0 ? (
                  <>
                    Resend code in{" "}
                    <span className="tabular-nums">{resendIn}s</span>.{" "}
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="font-bold text-navy-900 underline"
                      onClick={() => void onResend()}
                    >
                      Resend code
                    </button>{" "}
                    or{" "}
                  </>
                )}
                <button
                  type="button"
                  className="font-bold text-navy-900 underline"
                  onClick={() => {
                    void goTo(2);
                    window.setTimeout(() => {
                      document.getElementById(`${baseId}-email`)?.focus();
                    }, 0);
                  }}
                >
                  Change email
                </button>
              </p>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="flex flex-col gap-[inherit] motion-safe:animate-[signup-rise_0.25s_ease_both]">
              <div>
                <h1
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-2xl leading-[30px] font-extrabold tracking-[-0.01em] text-navy-900 outline-none"
                >
                  Set your password
                </h1>
                <p className="mt-2 text-sm text-label-2">
                  Your email is verified. Choose a password to finish creating your account.
                </p>
              </div>
              <PasswordFields
                id={`${baseId}`}
                password={password}
                confirm={confirmPassword}
                collapseRulesWhenMet
                showMatchHint={false}
                confirmError={errors.confirm}
                passwordError={errors.password}
                onPasswordChange={(v) => {
                  setPassword(v);
                  if (validatePassword(v).allMet) clearError("password");
                  if (confirmPassword && confirmPassword === v) clearError("confirm");
                }}
                onConfirmChange={(v) => {
                  setConfirmPassword(v);
                  if (v && v === password) clearError("confirm");
                }}
              />
            </div>
          ) : null}

          {step === 5 ? (
            <div className="flex flex-col gap-6 motion-safe:animate-[signup-rise_0.25s_ease_both]">
              <div
                className="flex items-center gap-3 rounded-2xl border border-[#c5e5d8] bg-brand-soft px-4 py-3.5"
                role="status"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <div className="flex flex-col gap-0.5 text-[13.5px] text-label-2">
                  <b className="text-[15px] font-extrabold text-navy-900">
                    Account created successfully
                  </b>
                  <span>Your email is verified and your account is ready.</span>
                </div>
              </div>
              <div>
                <h1
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-2xl leading-[30px] font-extrabold tracking-[-0.01em] text-navy-900 outline-none"
                >
                  Welcome to Tenify, {firstName}
                </h1>
                <p className="mt-2 text-sm text-label-2">
                  The account for {companyDisplay} is ready. Log in to add your logo and invite your
                  team.
                </p>
              </div>
              <Link href="/account/login" className="btn-primary w-full justify-center no-underline">
                Log in
              </Link>
            </div>
          ) : null}

          {formError && step <= 4 ? (
            <p className={fieldErrorClass} role="alert">
              {formError}
            </p>
          ) : null}

          {step <= 4 ? (
            <button
              type="submit"
              className="btn-primary mt-1 w-full justify-center disabled:opacity-60"
              disabled={sending || (step === 1 && isCustom)}
            >
              {sending ? "Please wait…" : ctaLabel}
            </button>
          ) : null}
        </form>
      </div>

      {step === 4 ? (
        <p className="text-center text-xs leading-snug text-label-2">
          By creating an account you agree to the{" "}
          <Link href={TERMS_URL} className="font-bold text-navy-900 underline">
            Terms of Use
          </Link>{" "}
          and{" "}
          <Link href={PRIVACY_URL} className="font-bold text-navy-900 underline">
            Privacy Policy
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  placeholder,
  error,
  maxLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  error?: string;
  maxLength?: number;
}) {
  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="mb-1.5 text-sm font-bold text-navy-900">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        className={fieldClass}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <p className={fieldErrorClass} aria-live="polite">
          {error}
        </p>
      ) : null}
    </div>
  );
}
