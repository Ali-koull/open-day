"use client";

import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge";
import { useCompareSelection } from "@/hooks/useCompareSelection";
import { localized, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const levelTone = { licence: "gold", master: "brand", other: "neutral" };
const levelKey = (level) =>
  `programs.level${level === "licence" ? "Licence" : level === "master" ? "Master" : "Other"}`;

export default function ProgramCard({ program, department, locale, messages, showCompare = true }) {
  const { selected, toggle } = useCompareSelection();
  const isSelected = selected.includes(program.slug);
  const accent = department?.accentColor || "#0b2a4a";
  const title = localized(program.title, locale);
  const duration = localized(program.duration, locale);

  const handleCompare = () => {
    const result = toggle(program.slug);
    if (!result.ok) {
      toast.error(t(messages, "common.compareLimit"));
    }
  };

  return (
    <article
      className="dept-scope group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface p-5 ps-6 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-hub)]"
      style={{ "--accent": accent }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-5 start-0 w-1 rounded-full bg-[var(--accent)]"
      />
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={levelTone[program.level] || "neutral"}>
            {t(messages, levelKey(program.level))}
          </Badge>
          {department ? (
            <span className="text-xs font-semibold text-gold-700">
              {localized(department.name, locale)}
            </span>
          ) : null}
        </div>
        {showCompare ? (
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-xs font-semibold text-muted transition-colors hover:text-brand-950">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={handleCompare}
              className="size-4 accent-[var(--color-brand-900)]"
            />
            {t(messages, "common.compare")}
          </label>
        ) : null}
      </div>

      <h3 className="mt-2 font-serif text-lg font-bold leading-snug text-brand-950">
        <Link
          href={`/${locale}/programs/${program.slug}`}
          className="transition-colors hover:text-gold-700"
        >
          {title}
        </Link>
      </h3>

      {localized(program.objectives, locale) ? (
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
          {localized(program.objectives, locale)}
        </p>
      ) : (
        <div className="flex-1" />
      )}

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <Clock aria-hidden="true" className="size-3.5 text-gold-700" />
          {duration || t(messages, "common.notAvailable")}
          {program.credits ? ` · ${program.credits}` : ""}
        </span>
        <Link
          href={`/${locale}/programs/${program.slug}`}
          aria-label={`${t(messages, "common.learnMore")} — ${title}`}
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-full border border-line text-brand-900 transition-colors",
            "hover:border-gold-500 hover:bg-gold-500 hover:text-brand-950",
          )}
        >
          <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
        </Link>
      </div>
    </article>
  );
}
