"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { fieldClass } from "@/lib/field-class";

type OtpInputProps = {
  value: string[];
  onChange: (digits: string[]) => void;
  invalid?: boolean;
  length?: number;
  disabled?: boolean;
};

export function OtpInput({
  value,
  onChange,
  invalid,
  length = 6,
  disabled,
}: OtpInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  function setDigit(index: number, digit: string) {
    const next = value.slice(0, length);
    while (next.length < length) next.push("");
    next[index] = digit;
    onChange(next);
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!text) return;
    event.preventDefault();
    const next = Array.from({ length }, (_, i) => text[i] ?? "");
    onChange(next);
    const focusAt = Math.min(text.length, length - 1);
    refs.current[focusAt]?.focus();
  }

  function onKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !value[index] && index > 0) {
      event.preventDefault();
      setDigit(index - 1, "");
      refs.current[index - 1]?.focus();
      return;
    }
    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      refs.current[index - 1]?.focus();
      return;
    }
    if (event.key === "ArrowRight" && index < length - 1) {
      event.preventDefault();
      refs.current[index + 1]?.focus();
    }
  }

  return (
    <div className="grid grid-cols-6 gap-2" role="group" aria-label="6-digit code">
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={`Digit ${index + 1}`}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          value={value[index] ?? ""}
          className={`${fieldClass} px-0 text-center text-[22px] font-extrabold ${
            invalid ? "border-danger" : ""
          }`}
          onChange={(event) => {
            const digit = event.target.value.replace(/\D/g, "").slice(-1);
            setDigit(index, digit);
            if (digit && index < length - 1) refs.current[index + 1]?.focus();
          }}
          onKeyDown={(event) => onKeyDown(index, event)}
          onPaste={onPaste}
        />
      ))}
    </div>
  );
}
