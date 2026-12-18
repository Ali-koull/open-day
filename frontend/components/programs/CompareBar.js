"use client";

import { Scale, X } from "lucide-react";
import Button from "@/components/ui/Button";
import { useCompareSelection } from "@/hooks/useCompareSelection";
import { localized, t } from "@/lib/i18n";

export default function CompareBar({ programs, locale, messages }) {
  const { selected, remove, clear } = useCompareSelection();
  if (!selected.length) return null;

  const items = selected
    .map((slug) => programs.find((program) => program.slug === slug))
    .filter(Boolean);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 p-3 shadow-[0_-12px_32px_-18px_rgba(7,29,51,0.4)] backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand-950">
            <Scale aria-hidden="true" className="size-4 text-gold-700" />
            {t(messages, "common.compareBar", { count: selected.length })}
          </span>
          {items.map((program) => (
            <span
              key={program.slug}
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line bg-ivory pe-0.5 ps-3 text-xs text-ink"
            >
              {localized(program.title, locale)}
              <button
                type="button"
                onClick={() => remove(program.slug)}
                aria-label={`${t(messages, "common.remove")} — ${localized(program.title, locale)}`}
                className="grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-brand-950"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clear}
            className="inline-flex min-h-11 items-center rounded-lg px-3 text-xs font-semibold text-muted transition-colors hover:bg-ivory hover:text-brand-950"
          >
            {t(messages, "programs.clearSelection")}
          </button>
          <Button href={`/${locale}/compare?slugs=${selected.join(",")}`}>
            <Scale aria-hidden="true" className="size-4" />
            {t(messages, "common.compare")}
          </Button>
        </div>
      </div>
    </div>
  );
}
