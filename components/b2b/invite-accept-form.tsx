"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { PasswordFields } from "@/components/b2b/password-field";
import { passwordError, passwordsMatch, validatePassword } from "@/lib/password";

const fieldClass =
  "h-12 w-full rounded-xl border border-neutral-300 bg-true-white px-4 text-[15px] font-semibold text-navy-900 outline-none focus:border-brand focus:ring-4 focus:ring-brand/15";

type Props = {
  token: string;
  email: string;
  companyName: string;
  role: string;
};

export function InviteAcceptForm({ token, email, companyName, role }: Props) {
  const router = useRouter();
  const baseId = useId();
  const [fullName, setFullName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const passwordProblem = passwordError(password, confirmPassword);
    if (passwordProblem) {
      setError(passwordProblem);
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/b2b/invites/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          full_name: fullName,
          job_title: jobTitle,
          phone,
          password,
          password_confirm: confirmPassword,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Could not accept invite.");
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  const canSubmit =
    !sending &&
    validatePassword(password).allMet &&
    passwordsMatch(password, confirmPassword);

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="rounded-xl bg-panel-grey p-4 text-sm text-neutral-700">
        <p>
          Joining <span className="font-extrabold text-navy-900">{companyName}</span> as{" "}
          <span className="font-extrabold text-navy-900">{role}</span>.
        </p>
        <p className="mt-1">
          Email: <span className="font-bold text-navy-900">{email}</span>
        </p>
      </div>

      <Field id={`${baseId}-name`} label="Full name" value={fullName} onChange={setFullName} />
      <Field
        id={`${baseId}-title`}
        label="Job title"
        value={jobTitle}
        onChange={setJobTitle}
      />
      <Field
        id={`${baseId}-phone`}
        label="Phone"
        value={phone}
        onChange={setPhone}
        type="tel"
      />
      <PasswordFields
        id={baseId}
        password={password}
        confirm={confirmPassword}
        onPasswordChange={setPassword}
        onConfirmChange={setConfirmPassword}
        passwordLabel="Create password"
      />

      {error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={!canSubmit}
        className="btn-navy min-h-12 w-full text-base font-bold disabled:opacity-60"
      >
        {sending ? "Joining…" : "Join company"}
      </button>
    </form>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-bold text-navy-900">
        {label}
      </label>
      <input
        id={id}
        type={type}
        required
        className={fieldClass}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
