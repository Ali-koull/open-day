"use client";

import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge";
import { useCompareSelection } from "@/hooks/useCompareSelection";
import { localized, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const levelTone = { licence: "success", master: "brand", other: "neutral" };

export default function ProgramCard({ program, department, locale, messages, showCompare = true }) {
  const { selected, toggle } = useCompareSelection();
  const isSelected = selected.includes(program.slug);

  const handleCompare = () => {
    const result = toggle(program.slug);
    if (!result.ok) {
      toast.error(t(messages, "common.compareLimit"));
    }
  };

  return (
    <article
      className="dept-scope group relative flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)] transition-transform hover:-translate-y-0.5"
      style={{ "--accent": department?.accentColor || "#2551eb" }}
    >
      <span aria-hidden="true" className="absolute inset-y-5 start-0 w-1 rounded-full bg-[var(--accent)]" />
      <div className="flex items-start justify-between gap-3 ps-2">
        <div className="flex flex-wrap gap-2">
          <Badge tone={levelTone[program.level] || "neutral"}>
            {t(messages, `programs.level${program.level === "licence" ? "Licence" : program.level === "master" ? "Master" : "Other"}`)}
          </Badge>
          {department ? (
            <span className="text-xs font-semibold" style={{ color: department.accentColor }}>
              {localized(department.name, locale)}
            </span>
          ) : null}
        </div>
        {showCompare ? (
          <label className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:border-brand-300">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={handleCompare}
              className="size-3.5 accent-[var(--accent)]"
            />
            {t(messages, "common.compare")}
          </label>
        ) : null}
      </div>

      <h3 className="mt-3 ps-2 text-lg font-bold leading-snug text-brand-950">
        <Link
          href={`/${locale}/programs/${program.slug}`}
          className="hover:text-brand-700 focus-visible:outline-none"
        >
          {localized(program.title, locale)}
        </Link>
      </h3>
      {localized(program.objectives, locale) ? (
        <p className="mt-2 line-clamp-3 flex-1 ps-2 text-sm leading-relaxed text-slate-600">
          {localized(program.objectives, locale)}
        </p>
      ) : (
        <div className="flex-1" />
      )}

      <div className="mt-4 flex items-center justify-between gap-3 ps-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Clock aria-hidden="true" className="size-3.5" />
          {localized(program.duration, locale) || t(messages, "common.notAvailable")}
          {program.credits ? ` · ${program.credits}` : ""}
        </span>
        <Link
          href={`/${locale}/programs/${program.slug}`}
          aria-label={`${t(messages, "common.learnMore")} — ${localized(program.title, locale)}`}
          className={cn(
            "grid size-8 place-items-center rounded-full border border-slate-200 text-slate-500 transition-colors",
            "group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]",
          )}
        >
          <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
        </Link>
      </div>
    </article>
  );
}
