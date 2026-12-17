"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, Sparkles } from "lucide-react";
import Disclaimer from "@/components/orientation/Disclaimer";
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
    return <div className="h-56 animate-pulse rounded-3xl bg-slate-100" />;
  }

  if (!result || (!result.departments?.length && !result.programs?.length)) {
    return (
      <EmptyState
        icon={Sparkles}
        title={t(messages, "orientation.resultsEmpty")}
        description={t(messages, "orientation.resultsEmptyText")}
        action={
          <Link
            href={`/${locale}/orientation`}
            className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
          >
            {t(messages, "orientation.start")}
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <Disclaimer messages={messages} />

      <section>
        <h2 className="text-xl font-extrabold text-brand-950">
          {t(messages, "orientation.resultsTitle")}
        </h2>
        <p className="mt-1 text-sm text-slate-600">{t(messages, "orientation.resultsSubtitle")}</p>

        <ol className="mt-5 space-y-3">
          {result.departments.map((entry, index) => (
            <li
              key={entry.department.slug}
              className="dept-scope rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              style={{ "--accent": entry.department.accentColor }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-full text-sm font-black text-white"
                    style={{ backgroundColor: entry.department.accentColor }}
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="flex items-center gap-2 text-base font-bold text-brand-950">
                      {localized(entry.department.name, locale)}
                      {index === 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                          <Award aria-hidden="true" className="size-3" />
                          {t(messages, "orientation.bestMatch")}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {localized(entry.department.tagline, locale)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold" style={{ color: entry.department.accentColor }}>
                  {entry.score}% {t(messages, "orientation.score")}
                </span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${entry.score}%`,
                    backgroundColor: entry.department.accentColor,
                  }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                <Link
                  href={`/${locale}/departments/${entry.department.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900"
                >
                  {t(messages, "orientation.seeDepartment")}
                  <ArrowRight aria-hidden="true" className="size-3.5 rtl:rotate-180" />
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {result.programs?.length ? (
        <section>
          <h2 className="text-lg font-extrabold text-brand-950">{t(messages, "programs.title")}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {result.programs.map((entry) => (
              <li key={entry.program.slug}>
                <Link
                  href={`/${locale}/programs/${entry.program.slug}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-brand-300"
                >
                  <div>
                    <p className="text-sm font-bold text-brand-950">
                      {localized(entry.program.title, locale)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {t(messages, "orientation.score")} : {entry.score}%
                    </p>
                  </div>
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-slate-300 rtl:rotate-180" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/${locale}/orientation`}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-brand-300 hover:text-brand-800"
        >
          {t(messages, "orientation.restart")}
        </Link>
        <Link
          href={`/${locale}/programs`}
          className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
        >
          {t(messages, "compare.goToCatalogue")}
        </Link>
      </div>
    </div>
  );
}
