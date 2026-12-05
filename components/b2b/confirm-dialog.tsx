"use client";

type Props = {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  danger = true,
  busy,
  onCancel,
  onConfirm,
}: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/45 p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-[440px] rounded-[24px] bg-true-white p-6 shadow-xl"
      >
        <h3 id="confirm-title" className="text-xl font-extrabold text-navy-900">
          {title}
        </h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-neutral-600">{body}</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="btn-navy min-h-11 border border-neutral-300 bg-true-white px-5 text-navy-900 hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={
              danger
                ? "inline-flex min-h-11 items-center justify-center rounded-full bg-danger px-5 text-[15px] font-bold text-true-white hover:bg-[#b42b2b] disabled:opacity-45"
                : "btn-primary min-h-11 px-5"
            }
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
