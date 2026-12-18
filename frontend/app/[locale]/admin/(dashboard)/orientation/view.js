"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { useAdmin } from "@/components/admin/AdminProvider";
import Badge from "@/components/ui/Badge";
import { localized, t } from "@/lib/i18n";

export default function OrientationView({ locale, messages }) {
  const { ready, data } = useAdmin();
  if (!ready || !data) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

  const questionnaire = data.questionnaire;

  return (
    <>
      <AdminPageHeader
        title={t(messages, "admin.orientation")}
        subtitle={localized(questionnaire.title, locale)}
        actions={
          <Link
            href={`/${locale}/orientation`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-gold-400 hover:text-brand-950"
          >
            <ExternalLink aria-hidden="true" className="size-3.5" />
            {t(messages, "common.viewAll")}
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.form.question")}</h2>
          <ol className="mt-3 space-y-3">
            {questionnaire.questions.map((question, index) => (
              <li key={question.id} className="rounded-xl border border-line p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">
                    {index + 1}. {localized(question.question, locale)}
                  </p>
                  <Badge tone={question.type === "multiple" ? "brand" : "neutral"}>
                    {question.type === "multiple" ? t(messages, "orientation.selectMany") : t(messages, "orientation.selectOne")}
                  </Badge>
                </div>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {question.options.map((option) => (
                    <li key={option.id} className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] text-muted">
                      {localized(option.label, locale)}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.stats.orientationCompletions")}</h2>
            <p className="mt-2 text-3xl font-extrabold text-brand-950">1 462</p>
            <p className="text-xs text-muted">{t(messages, "admin.stats.last30")}</p>
          </section>
          <section className="rounded-2xl border border-gold-200 bg-gold-50 p-5 text-sm leading-relaxed text-brand-950">
            <p className="font-bold">{t(messages, "common.notice")}</p>
            <p className="mt-1">{t(messages, "orientation.disclaimer")}</p>
          </section>
        </div>
      </div>
    </>
  );
}
