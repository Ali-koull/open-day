"use client";

import Link from "next/link";
import { Scale, X } from "lucide-react";
import { useCompareSelection } from "@/hooks/useCompareSelection";
import { localized, t } from "@/lib/i18n";

export default function CompareBar({ programs, locale, messages }) {
  const { selected, remove, clear } = useCompareSelection();
  if (!selected.length) return null;

  const items = selected
    .map((slug) => programs.find((program) => program.slug === slug))
    .filter(Boolean);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-200 bg-white/95 p-3 shadow-[0_-10px_30px_-15px_rgba(15,33,103,0.4)] backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-900">
            <Scale aria-hidden="true" className="size-4" />
            {t(messages, "common.compareBar", { count: selected.length })}
          </span>
          {items.map((program) => (
            <span
              key={program.slug}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
            >
              {localized(program.title, locale)}
              <button
                type="button"
                onClick={() => remove(program.slug)}
                aria-label={`${t(messages, "common.remove")} — ${localized(program.title, locale)}`}
                className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X aria-hidden="true" className="size-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clear}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100"
          >
            {t(messages, "programs.clearSelection")}
          </button>
          <Link
            href={`/${locale}/compare?slugs=${selected.join(",")}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
          >
            <Scale aria-hidden="true" className="size-4" />
            {t(messages, "common.compare")}
          </Link>
        </div>
      </div>
    </div>
  );
}
