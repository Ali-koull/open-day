"use client";

import { cn } from "@/lib/utils";

export function inputClass(error, extra) {
  return cn(
    "min-h-11 w-full rounded-xl border bg-surface px-3 py-2.5 text-sm text-ink transition-colors placeholder:text-muted/75 hover:border-gold-400 focus-visible:border-gold-500",
    error ? "border-red-400" : "border-line",
    extra,
  );
}

export function Field({ id, label, required, hint, error, children, className }) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700 rtl:tracking-normal rtl:normal-case"
        >
          {label} {required ? <span className="text-red-700">*</span> : null}
        </label>
        {hint ? <span className="text-[11px] text-muted/75">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
