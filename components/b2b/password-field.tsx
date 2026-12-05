"use client";

import { useId, useState } from "react";
import { fieldClass, fieldErrorClass } from "@/lib/field-class";
import { passwordsMatch, validatePassword } from "@/lib/password";

type PasswordFieldsProps = {
  id?: string;
  password: string;
  confirm: string;
  onPasswordChange: (value: string) => void;
  onConfirmChange: (value: string) => void;
  className?: string;
  passwordLabel?: string;
  confirmLabel?: string;
  /** When true, hide the rules list once every rule passes (signup stepper). */
  collapseRulesWhenMet?: boolean;
  passwordError?: string;
  confirmError?: string;
  showMatchHint?: boolean;
};

export function PasswordFields({
  id,
  password,
  confirm,
  onPasswordChange,
  onConfirmChange,
  className = "",
  passwordLabel = "Password",
  confirmLabel = "Confirm password",
  collapseRulesWhenMet = false,
  passwordError,
  confirmError,
  showMatchHint = true,
}: PasswordFieldsProps) {
  const generatedId = useId();
  const baseId = id ?? generatedId;
  const passwordId = `${baseId}-password`;
  const confirmId = `${baseId}-confirm`;
  const hintId = `${baseId}-rules`;
  const matchId = `${baseId}-match`;
  const [visible, setVisible] = useState(false);

  const { rules, allMet } = validatePassword(password);
  const showRules = password.length > 0 && !(collapseRulesWhenMet && allMet);
  const showMatch = showMatchHint && confirm.length > 0;
  const matched = passwordsMatch(password, confirm);
  const inputType = visible ? "text" : "password";

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={passwordId} className="text-sm font-bold text-navy-900">
          {passwordLabel}
        </label>
        <div className="relative">
          <input
            id={passwordId}
            type={inputType}
            value={password}
            autoComplete="new-password"
            required
            aria-invalid={
              passwordError || (password.length > 0 && !allMet) ? true : undefined
            }
            aria-describedby={hintId}
            className={`${fieldClass} pr-16`}
            onChange={(event) => onPasswordChange(event.target.value)}
          />
          <button
            type="button"
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg px-2.5 py-2 text-[13px] font-bold text-navy-900"
            aria-controls={passwordId}
            aria-pressed={visible}
            onClick={() => setVisible((v) => !v)}
          >
            {visible ? "Hide" : "Show"}
          </button>
        </div>
        {passwordError ? (
          <p className={fieldErrorClass} aria-live="polite">
            {passwordError}
          </p>
        ) : null}
        {showRules ? (
          <ul
            id={hintId}
            className="mt-1 flex flex-wrap gap-x-3.5 gap-y-1"
            aria-label="Password rules"
          >
            {rules.map((rule) => {
              const ok = rule.passed;
              return (
                <li
                  key={rule.id}
                  className={`text-[12.5px] font-semibold ${
                    ok ? "text-success" : password.length > 0 ? "text-danger" : "text-neutral-500"
                  }`}
                >
                  <span aria-hidden>{ok ? "✓ " : "○ "}</span>
                  {rule.label}
                </li>
              );
            })}
          </ul>
        ) : (
          <span id={hintId} className="sr-only">
            Password rules met.
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={confirmId} className="text-sm font-bold text-navy-900">
          {confirmLabel}
        </label>
        <input
          id={confirmId}
          type={inputType}
          value={confirm}
          autoComplete="new-password"
          required
          aria-invalid={
            confirmError || (showMatch && !matched) ? true : undefined
          }
          aria-describedby={matchId}
          className={fieldClass}
          onChange={(event) => onConfirmChange(event.target.value)}
        />
        {confirmError ? (
          <p id={matchId} className={fieldErrorClass} aria-live="polite">
            {confirmError}
          </p>
        ) : showMatchHint ? (
          <p
            id={matchId}
            className={`text-xs font-semibold ${
              !showMatch ? "text-neutral-500" : matched ? "text-brand" : "text-danger"
            }`}
          >
            {!showMatch
              ? "Re-enter your password to confirm."
              : matched
                ? "Passwords match."
                : "Passwords do not match."}
          </p>
        ) : (
          <span id={matchId} className="sr-only" />
        )}
      </div>
    </div>
  );
}
