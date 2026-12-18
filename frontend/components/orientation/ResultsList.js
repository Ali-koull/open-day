"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, Sparkles } from "lucide-react";
import Disclaimer from "@/components/orientation/Disclaimer";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { ORIENTATION_RESULT_KEY } from "@/lib/orientation";
import { localized, t } from "@/lib/i18n";

export default function ResultsList({ locale, messages }) {
  const [result, setResult] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(ORIENTATION_RESULT_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResult(raw ? JSON.parse(raw) : null);
    } catch {
      setResult(null);
    }
    setReady(true);
  }, []);

  if (!ready) {
    return <div className="h-56 animate-pulse rounded-3xl bg-surface-muted" />;
  }

  if (!result || (!result.departments?.length && !result.programs?.length)) {
    return (
      <EmptyState
        icon={Sparkles}
        title={t(messages, "orientation.resultsEmpty")}
        description={t(messages, "orientation.resultsEmptyText")}
        action={
          <Button href={`/${locale}/orientation`}>
            {t(messages, "orientation.start")}
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <Disclaimer messages={messages} />

      <section>
        <h2 className="font-serif text-2xl font-bold tracking-tight text-brand-950">
          {t(messages, "orientation.resultsTitle")}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          {t(messages, "orientation.resultsSubtitle")}
        </p>

        <ol className="mt-5 space-y-3">
          {result.departments.map((entry, index) => {
            const tagline = localized(entry.department.tagline, locale);
            return (
              <li
                key={entry.department.slug}
                className="dept-scope rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"
                style={{ "--accent": entry.department.accentColor }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className="grid size-10 shrink-0 place-items-center rounded-full font-serif text-sm font-bold text-white"
                      style={{ backgroundColor: entry.department.accentColor }}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <p className="flex flex-wrap items-center gap-2 font-serif text-base font-bold text-brand-950">
                        {localized(entry.department.name, locale)}
                        {index === 0 ? (
                          <Badge tone="gold">
                            <Award aria-hidden="true" className="size-3" />
                            {t(messages, "orientation.bestMatch")}
                          </Badge>
                        ) : null}
                      </p>
                      {tagline ? (
                        <p className="mt-1 text-sm leading-relaxed text-muted">{tagline}</p>
                      ) : null}
                    </div>
                  </div>
                  <span className="text-sm font-bold" style={{ color: entry.department.accentColor }}>
                    {entry.score}% {t(messages, "orientation.score")}
                  </span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${entry.score}%`,
                      backgroundColor: entry.department.accentColor,
                    }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-3">
                  <Link
                    href={`/${locale}/departments/${entry.department.slug}`}
                    className="inline-flex min-h-11 items-center gap-1 text-xs font-bold text-gold-700 transition-colors hover:text-brand-950"
                  >
                    {t(messages, "orientation.seeDepartment")}
                    <ArrowRight aria-hidden="true" className="size-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {result.programs?.length ? (
        <section>
          <h2 className="font-serif text-xl font-bold tracking-tight text-brand-950">
            {t(messages, "programs.title")}
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {result.programs.map((entry) => (
              <li key={entry.program.slug}>
                <Link
                  href={`/${locale}/programs/${entry.program.slug}`}
                  className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] transition-colors hover:border-gold-400"
                >
                  <div>
                    <p className="text-sm font-bold leading-snug text-brand-950">
                      {localized(entry.program.title, locale)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {t(messages, "orientation.score")} : {entry.score}%
                    </p>
                  </div>
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-gold-700 rtl:rotate-180" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button href={`/${locale}/orientation`} variant="secondary">
          {t(messages, "orientation.restart")}
        </Button>
        <Button href={`/${locale}/programs`}>
          {t(messages, "compare.goToCatalogue")}
        </Button>
      </div>
    </div>
  );
}
