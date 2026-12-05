"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useId, useState, type FormEvent } from "react";

const fieldClass =
  "h-12 w-full rounded-xl border border-neutral-300 bg-true-white px-4 text-[15px] font-semibold text-navy-900 outline-none focus:border-brand focus:ring-4 focus:ring-brand/15";

export function B2BLoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/account";
  const baseId = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      const response = await fetch("/api/b2b/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Could not sign in.");
        return;
      }
      router.push(next.startsWith("/") ? next : "/account");
      router.refresh();
    } catch {
      setError("Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${baseId}-email`} className="text-sm font-bold text-navy-900">
          Work email
        </label>
        <input
          id={`${baseId}-email`}
          type="email"
          autoComplete="email"
          required
          className={fieldClass}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${baseId}-password`} className="text-sm font-bold text-navy-900">
          Password
        </label>
        <input
          id={`${baseId}-password`}
          type="password"
          autoComplete="current-password"
          required
          className={fieldClass}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={sending}
        className="btn-navy min-h-12 w-full text-base font-bold disabled:opacity-60"
      >
        {sending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-sm text-neutral-600">
        New company?{" "}
        <a href="/for-businesses/signup" className="font-bold text-navy-900 underline">
          Create an account
        </a>
      </p>
    </form>
  );
}
