import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, GraduationCap, Layers, Mail } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import LastUpdatedBadge from "@/components/programs/LastUpdatedBadge";
import CompareToggle from "@/components/programs/CompareToggle";
import Badge from "@/components/ui/Badge";
import { getDepartmentData, getDepartmentsData, getProgramData, getProgramsData } from "@/lib/data";
import { getMessages, localized, t } from "@/lib/i18n";

export async function generateStaticParams() {
  const programs = await getProgramsData();
  return programs.map((program) => ({ slug: program.slug }));
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const [program, messages] = await Promise.all([getProgramData(slug, locale), getMessages(locale)]);
  if (!program) return {};
  return {
    title: localized(program.title, locale),
    description: localized(program.objectives, locale) || t(messages, "programs.subtitle"),
  };
}

export default async function ProgramDetailPage({ params }) {
  const { locale, slug } = await params;
  const messages = getMessages(locale);
  const [program, departments] = await Promise.all([getProgramData(slug, locale), getDepartmentsData(locale)]);
  if (!program) notFound();

  const department = departments.find((item) => item.slug === program.department);

  const accessConditions = localized(program.accessConditions, locale);
  const sections = [
    { title: t(messages, "programs.objectives"), text: localized(program.objectives, locale) },
    { title: t(messages, "programs.skills"), text: localized(program.skills, locale) },
    { title: t(messages, "programs.outline"), text: localized(program.outline, locale) },
    { title: t(messages, "programs.careers"), text: localized(program.careers, locale) },
    { title: t(messages, "programs.furtherStudies"), text: localized(program.furtherStudies, locale) },
  ].filter((section) => section.text);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "programs.eyebrow")}
        title={localized(program.title, locale)}
        subtitle={localized(program.objectives, locale)}
        breadcrumbs={[
          { label: t(messages, "nav.programs"), href: `/${locale}/programs` },
          { label: localized(program.title, locale) },
        ]}
        accentColor={department?.accentColor}
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone={program.level === "master" ? "brand" : program.level === "licence" ? "success" : "neutral"}>
            {t(
              messages,
              `programs.level${program.level === "licence" ? "Licence" : program.level === "master" ? "Master" : "Other"}`,
            )}
          </Badge>
          {department ? (
            <Link href={`/${locale}/departments/${department.slug}`}>
              <Badge tone="accent" style={{ "--accent": department.accentColor }}>
                {localized(department.name, locale)}
              </Badge>
            </Link>
          ) : null}
          {program.duration ? <Badge tone="neutral">{localized(program.duration, locale)}</Badge> : null}
          {program.credits ? <Badge tone="neutral">{program.credits}</Badge> : null}
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="dept-scope space-y-8" style={{ "--accent": department?.accentColor || "#2551eb" }}>
            {sections.length || accessConditions ? (
              <div className="prose-portal max-w-none text-slate-600">
                {sections.map((section) => (
                  <section key={section.title}>
                    <h2>{section.title}</h2>
                    <p>{section.text}</p>
                  </section>
                ))}

                {accessConditions ? (
                  <section>
                    <h2>{t(messages, "programs.accessConditions")}</h2>
                    <p>{accessConditions}</p>
                  </section>
                ) : null}
                <LastUpdatedBadge
                  date={program.accessUpdated || program.updatedAt}
                  locale={locale}
                  messages={messages}
                  sourceUrl={program.sourceUrl}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-600">
                  {t(messages, "programs.officialFallback")}
                </p>
                <LastUpdatedBadge
                  date={program.accessUpdated || program.updatedAt}
                  locale={locale}
                  messages={messages}
                  sourceUrl={program.sourceUrl}
                />
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <CompareToggle slug={program.slug} messages={messages} />
              <Link
                href={`/${locale}/programs`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-brand-400 hover:text-brand-800"
              >
                {t(messages, "compare.goToCatalogue")}
                <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {t(messages, "common.department")}
              </p>
              {department ? (
                <Link
                  href={`/${locale}/departments/${department.slug}`}
                  className="mt-2 block rounded-xl border border-slate-200 p-4 hover:border-brand-300"
                >
                  <p className="text-sm font-bold text-brand-950">{localized(department.name, locale)}</p>
                  {localized(department.tagline, locale) ? (
                    <p className="mt-1 text-xs text-slate-500">{localized(department.tagline, locale)}</p>
                  ) : null}
                  <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                    {t(messages, "common.discover")}
                    <ArrowRight aria-hidden="true" className="size-3 rtl:rotate-180" />
                  </p>
                </Link>
              ) : null}
            </div>

            <dl className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm">
              <div className="flex items-center gap-2">
                <GraduationCap aria-hidden="true" className="size-4 text-brand-500" />
                <dt className="text-slate-500">{t(messages, "common.level")}</dt>
                <dd className="ms-auto font-semibold text-brand-950">
                  {t(
                    messages,
                    `programs.level${program.level === "licence" ? "Licence" : program.level === "master" ? "Master" : "Other"}`,
                  )}
                </dd>
              </div>
              <div className="flex items-center gap-2">
                <Clock aria-hidden="true" className="size-4 text-brand-500" />
                <dt className="text-slate-500">{t(messages, "common.duration")}</dt>
                <dd className="ms-auto font-semibold text-brand-950">{localized(program.duration, locale)}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Layers aria-hidden="true" className="size-4 text-brand-500" />
                <dt className="text-slate-500">{t(messages, "programs.credits")}</dt>
                <dd className="ms-auto font-semibold text-brand-950">{program.credits || "—"}</dd>
              </div>
            </dl>

            <div className="rounded-2xl border border-brand-100 bg-brand-50 p-5">
              <p className="text-sm font-bold text-brand-950">{t(messages, "faq.stillQuestions")}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {t(messages, "faq.stillQuestionsText")}
              </p>
              <Link
                href={`/${locale}/contact?department=${program.department}`}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:text-brand-900"
              >
                <Mail aria-hidden="true" className="size-3.5" />
                {t(messages, "faq.askQuestion")}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
