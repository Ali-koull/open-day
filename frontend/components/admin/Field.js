"use client";

import { cn } from "@/lib/utils";

export function inputClass(error, extra) {
  return cn(
    "w-full rounded-xl border bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400",
    error ? "border-red-400" : "border-slate-300",
    extra,
  );
}

export function Field({ id, label, required, hint, error, children, className }) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-bold uppercase tracking-wide text-slate-600">
          {label} {required ? <span className="text-red-500">*</span> : null}
        </label>
        {hint ? <span className="text-[11px] text-slate-400">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
