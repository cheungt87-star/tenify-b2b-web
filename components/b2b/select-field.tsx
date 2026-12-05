"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { fieldClass } from "@/lib/field-class";

export type SelectOption = {
  value: string;
  label: string;
  muted?: boolean;
};

type SelectFieldProps = {
  id?: string;
  label: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
  error?: string;
  errorId?: string;
  className?: string;
  /** Narrower trigger for dial-code rows. */
  compact?: boolean;
};

export function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = "Select one",
  invalid,
  error,
  errorId,
  className = "",
  compact = false,
}: SelectFieldProps) {
  const generatedId = useId();
  const baseId = id ?? generatedId;
  const buttonId = `${baseId}-btn`;
  const menuId = `${baseId}-menu`;
  const listErrorId = errorId ?? `${baseId}-error`;

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  useEffect(() => {
    if (!open) return;
    function onDoc(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  function openMenu(initialActive = selectedIndex >= 0 ? selectedIndex : 0) {
    setActive(initialActive);
    setOpen(true);
  }

  function pick(index: number) {
    const option = options[index];
    if (!option || option.muted) return;
    onChange(option.value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Tab") {
      setOpen(false);
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      pick(active);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setActive((prev) => {
        let next = prev;
        for (let i = 0; i < options.length; i++) {
          next = (next + delta + options.length) % options.length;
          if (!options[next]?.muted) return next;
        }
        return prev;
      });
      return;
    }
    if (event.key.length === 1) {
      const key = event.key.toLowerCase();
      const start = open ? active : selectedIndex >= 0 ? selectedIndex : -1;
      for (let n = 1; n <= options.length; n++) {
        const j = (start + n) % options.length;
        const labelText = options[j]?.label.replace(/[^A-Za-z0-9+]/g, "").toLowerCase() ?? "";
        if (labelText.startsWith(key) && !options[j]?.muted) {
          if (!open) openMenu(j);
          else setActive(j);
          break;
        }
      }
    }
  }

  return (
    <div className={`flex flex-col ${className}`}>
      <label htmlFor={buttonId} className="mb-1.5 text-sm font-bold text-navy-900">
        {label}
      </label>
      <div ref={wrapRef} className="relative">
        <button
          ref={buttonRef}
          type="button"
          id={buttonId}
          className={`${fieldClass} flex items-center pr-10 text-left ${
            compact ? "px-3" : ""
          } ${!selected ? "font-medium text-neutral-500" : ""} ${
            invalid ? "border-danger" : ""
          }`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={menuId}
          aria-describedby={error ? listErrorId : undefined}
          onClick={() => {
            if (open) setOpen(false);
            else openMenu();
          }}
          onKeyDown={onKeyDown}
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%230f1f2e' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: compact ? "right 12px center" : "right 16px center",
            backgroundSize: "16px",
          }}
        >
          {selected?.label ?? placeholder}
        </button>
        {open ? (
          <ul
            id={menuId}
            role="listbox"
            className={`absolute z-30 mt-1.5 max-h-[264px] overflow-auto rounded-2xl border border-neutral-200 bg-true-white p-1.5 shadow-[0_12px_32px_-8px_rgba(15,31,46,0.18),0_2px_6px_rgba(15,31,46,0.06)] ${
              compact ? "left-0 min-w-[210px]" : "inset-x-0"
            }`}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              const isActive = index === active;
              return (
                <li
                  key={option.value || `empty-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-[15px] font-semibold text-navy-900 ${
                    option.muted ? "font-medium text-neutral-500" : ""
                  } ${isSelected ? "bg-brand-soft" : isActive ? "bg-panel-grey" : ""}`}
                  onMouseEnter={() => setActive(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => pick(index)}
                >
                  <span>{option.label}</span>
                  {isSelected ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-brand"
                      aria-hidden
                    >
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
      {error ? (
        <p id={listErrorId} className="mt-1 text-[13px] leading-4 font-semibold text-danger" aria-live="polite">
          {error}
        </p>
      ) : null}
    </div>
  );
}
