"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { useAdmin } from "@/components/admin/AdminProvider";
import Badge from "@/components/ui/Badge";
import { localized, t } from "@/lib/i18n";

export default function OrientationView({ locale, messages }) {
  const { ready, data } = useAdmin();
  if (!ready || !data) return <div className="h-64 animate-pulse rounded-2xl bg-white" />;

  const questionnaire = data.questionnaire;

  return (
    <>
      <AdminPageHeader
        title={t(messages, "admin.orientation")}
        subtitle={localized(questionnaire.title, locale)}
        actions={
          <Link
            href={`/${locale}/orientation`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-300 hover:text-brand-800"
          >
            <ExternalLink aria-hidden="true" className="size-3.5" />
            {t(messages, "common.viewAll")}
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.form.question")}</h2>
          <ol className="mt-3 space-y-3">
            {questionnaire.questions.map((question, index) => (
              <li key={question.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800">
                    {index + 1}. {localized(question.question, locale)}
                  </p>
                  <Badge tone={question.type === "multiple" ? "brand" : "neutral"}>
                    {question.type === "multiple" ? t(messages, "orientation.selectMany") : t(messages, "orientation.selectOne")}
                  </Badge>
                </div>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {question.options.map((option) => (
                    <li key={option.id} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] text-slate-600">
                      {localized(option.label, locale)}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.stats.orientationCompletions")}</h2>
            <p className="mt-2 text-3xl font-extrabold text-brand-950">1 462</p>
            <p className="text-xs text-slate-500">{t(messages, "admin.stats.last30")}</p>
          </section>
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900">
            <p className="font-bold">{t(messages, "common.notice")}</p>
            <p className="mt-1">{t(messages, "orientation.disclaimer")}</p>
          </section>
        </div>
      </div>
    </>
  );
}
