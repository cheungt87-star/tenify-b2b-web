"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { OtpInput } from "@/components/b2b/otp-input";
import { PasswordFields } from "@/components/b2b/password-field";
import { SelectField } from "@/components/b2b/select-field";
import { fieldClass } from "@/lib/field-class";
import { passwordError, passwordsMatch, validatePassword } from "@/lib/password";
import {
  DEFAULT_DIAL_CODE,
  DIAL_CODES,
  normalizeNationalNumber,
} from "@/lib/phone";
import { SIGNUP_OTP_LENGTH } from "@/lib/signup-otp";

const DIAL_OPTIONS = DIAL_CODES.map((d) => ({ value: d.value, label: d.label }));

type Props = {
  token: string;
  companyName: string;
  logoUrl: string | null;
};

type Step = "details" | "otp" | "password";

export function JoinForm({ token, companyName, logoUrl }: Props) {
  const router = useRouter();
  const baseId = useId();
  const [step, setStep] = useState<Step>("details");
  const [fullName, setFullName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [email, setEmail] = useState("");
  const [dialCode, setDialCode] = useState(DEFAULT_DIAL_CODE);
  const [nationalNumber, setNationalNumber] = useState("");
  const [otp, setOtp] = useState<string[]>(Array(SIGNUP_OTP_LENGTH).fill(""));
  const [proof, setProof] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function sendCode() {
    setError("");
    if (!fullName.trim() || !jobTitle.trim() || !email.trim()) {
      setError("Fill in your name, role, and email.");
      return;
    }
    const national = normalizeNationalNumber(nationalNumber);
    if (!/^\d{6,12}$/.test(national)) {
      setError("Enter a valid phone number.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/b2b/signup/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Could not send the code.");
        return;
      }
      setStep("otp");
    } catch {
      setError("Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    setError("");
    const code = otp.join("");
    if (code.length !== SIGNUP_OTP_LENGTH) {
      setError("Enter the 6-digit code.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/b2b/signup/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = (await response.json()) as { error?: string; proof?: string };
      if (!response.ok || !data.proof) {
        setError(data.error || "That code is invalid or has expired.");
        return;
      }
      setProof(data.proof);
      setStep("password");
    } catch {
      setError("Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function join() {
    setError("");
    const passwordProblem = passwordError(password, confirmPassword);
    if (passwordProblem) {
      setError(passwordProblem);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/b2b/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          full_name: fullName,
          job_title: jobTitle,
          email,
          dial_code: dialCode,
          national_number: nationalNumber,
          password,
          password_confirm: confirmPassword,
          proof,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        signedIn?: boolean;
      };
      if (!response.ok) {
        setError(data.error || "Could not join the company.");
        return;
      }
      if (data.signedIn) {
        router.push("/account");
      } else {
        router.push("/account/login");
      }
      router.refresh();
    } catch {
      setError("Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const canPassword =
    !busy &&
    validatePassword(password).allMet &&
    passwordsMatch(password, confirmPassword);

  const initial =
    companyName.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="rounded-[24px] border border-neutral-200 bg-true-white p-6">
      <div className="mb-6 flex items-center gap-3">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border bg-true-white ${
            logoUrl
              ? "rounded-[14px] border-neutral-200"
              : "rounded-full border-dashed border-neutral-300 bg-panel-grey text-[22px] font-extrabold text-neutral-600"
          }`}
          aria-hidden="true"
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" className="max-h-full max-w-full object-contain" />
          ) : (
            initial
          )}
        </div>
        <div>
          <p className="text-xs font-extrabold tracking-wide text-neutral-500 uppercase">
            Join
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
            {companyName}
          </h1>
        </div>
      </div>

      {step === "details" ? (
        <div className="flex flex-col gap-4">
          <div>
            <label htmlFor={`${baseId}-name`} className="text-sm font-bold text-navy-900">
              Full name
            </label>
            <input
              id={`${baseId}-name`}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={`${fieldClass} mt-1.5`}
              autoComplete="name"
            />
          </div>
          <div>
            <label htmlFor={`${baseId}-role`} className="text-sm font-bold text-navy-900">
              Role
            </label>
            <input
              id={`${baseId}-role`}
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className={`${fieldClass} mt-1.5`}
              placeholder="Property manager"
            />
          </div>
          <div>
            <label htmlFor={`${baseId}-email`} className="text-sm font-bold text-navy-900">
              Work email
            </label>
            <input
              id={`${baseId}-email`}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${fieldClass} mt-1.5`}
              autoComplete="email"
            />
          </div>
          <div>
            <span className="text-sm font-bold text-navy-900">Phone number</span>
            <div className="mt-1.5 flex gap-2">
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
              <input
                type="tel"
                inputMode="tel"
                value={nationalNumber}
                onChange={(e) => setNationalNumber(e.target.value)}
                className={`${fieldClass} min-w-0 flex-1`}
                placeholder="50 123 4567"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void sendCode()}
            className="btn-primary mt-2 min-h-12"
          >
            Continue
          </button>
        </div>
      ) : null}

      {step === "otp" ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-neutral-600">
            Enter the 6-digit code we sent to{" "}
            <b className="text-navy-900">{email}</b>.
          </p>
          <OtpInput value={otp} onChange={setOtp} />
          <button
            type="button"
            disabled={busy}
            onClick={() => void verifyCode()}
            className="btn-primary min-h-12"
          >
            Verify email
          </button>
          <button
            type="button"
            className="text-sm font-bold text-navy-900 underline"
            onClick={() => setStep("details")}
          >
            Change details
          </button>
        </div>
      ) : null}

      {step === "password" ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-neutral-600">
            Choose a password for Tenify. You’ll use it on the web and in the iPhone app.
          </p>
          <PasswordFields
            password={password}
            confirm={confirmPassword}
            onPasswordChange={setPassword}
            onConfirmChange={setConfirmPassword}
          />
          <button
            type="button"
            disabled={!canPassword}
            onClick={() => void join()}
            className="btn-primary min-h-12 disabled:opacity-45"
          >
            Join company
          </button>
        </div>
      ) : null}

      {error ? (
        <p className="mt-4 text-[15px] font-semibold text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
