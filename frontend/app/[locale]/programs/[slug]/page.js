import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, ExternalLink, GraduationCap, Layers, Mail } from "lucide-react";
import Image from "next/image";
import PageHeader from "@/components/layout/PageHeader";
import LastUpdatedBadge from "@/components/programs/LastUpdatedBadge";
import CompareToggle from "@/components/programs/CompareToggle";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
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

const levelKey = (level) =>
  `programs.level${level === "licence" ? "Licence" : level === "master" ? "Master" : "Other"}`;

export default async function ProgramDetailPage({ params }) {
  const { locale, slug } = await params;
  const messages = getMessages(locale);
  const [program, departments] = await Promise.all([getProgramData(slug, locale), getDepartmentsData(locale)]);
  if (!program) notFound();

  const department = departments.find((item) => item.slug === program.department);
  const accent = department?.accentColor || "#0b2a4a";
  const duration = localized(program.duration, locale);
  const accessConditions = localized(program.accessConditions, locale);
  const objectives = localized(program.objectives, locale);

  const sections = [
    { title: t(messages, "programs.objectives"), text: objectives },
    { title: t(messages, "programs.skills"), text: localized(program.skills, locale) },
    { title: t(messages, "programs.outline"), text: localized(program.outline, locale) },
    { title: t(messages, "programs.careers"), text: localized(program.careers, locale) },
    { title: t(messages, "programs.furtherStudies"), text: localized(program.furtherStudies, locale) },
  ].filter((section) => section.text);

  const facts = [
    { Icon: GraduationCap, label: t(messages, "common.level"), value: t(messages, levelKey(program.level)) },
    { Icon: Clock, label: t(messages, "common.duration"), value: duration || "—" },
    { Icon: Layers, label: t(messages, "programs.credits"), value: program.credits || "—" },
  ];

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "programs.eyebrow")}
        title={localized(program.title, locale)}
        subtitle={objectives || undefined}
        breadcrumbs={[
          { label: t(messages, "nav.programs"), href: `/${locale}/programs` },
          { label: localized(program.title, locale) },
        ]}
        accentColor={accent}
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone={program.level === "master" ? "brand" : program.level === "licence" ? "gold" : "neutral"}>
            {t(messages, levelKey(program.level))}
          </Badge>
          {department ? (
            <Link
              href={`/${locale}/departments/${department.slug}`}
              className="inline-flex min-h-11 items-center sm:min-h-0"
            >
              <Badge tone="accent" style={{ "--accent": department.accentColor }}>
                {localized(department.name, locale)}
              </Badge>
            </Link>
          ) : null}
          {duration ? <Badge tone="neutral">{duration}</Badge> : null}
          {program.credits ? <Badge tone="neutral">{program.credits}</Badge> : null}
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="dept-scope min-w-0 space-y-8" style={{ "--accent": accent }}>
            {sections.length || accessConditions ? (
              <div className="rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
                <div className="prose-portal max-w-none">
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
                </div>
                <div className="mt-6">
                  <LastUpdatedBadge
                    date={program.accessUpdated || program.updatedAt}
                    locale={locale}
                    messages={messages}
                    sourceUrl={program.sourceUrl}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="on-dark relative overflow-hidden rounded-3xl bg-brand-950 p-6 text-white shadow-[var(--shadow-elevated)] sm:p-8">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -end-16 -top-20 size-64 rounded-full border-[24px] border-gold-500/10"
                  />
                  <p className="relative text-xs font-bold uppercase tracking-[0.18em] text-gold-300 rtl:tracking-normal rtl:normal-case">
                    {t(messages, "programs.eyebrow")}
                  </p>
                  <h2 className="relative mt-2 font-serif text-2xl font-bold tracking-tight text-white">
                    {t(messages, "programs.source")}
                  </h2>
                  <p className="relative mt-3 max-w-2xl text-sm leading-relaxed text-brand-100 sm:text-base">
                    {t(messages, "programs.officialFallback")}
                  </p>
                  {program.sourceUrl ? (
                    <a
                      href={program.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold-500 px-4 text-sm font-bold text-brand-950 transition-colors hover:bg-gold-400"
                    >
                      {t(messages, "programs.source")}
                      <ExternalLink aria-hidden="true" className="size-4" />
                    </a>
                  ) : null}
                </div>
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
              <Button href={`/${locale}/programs`} variant="secondary">
                <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
                {t(messages, "compare.goToCatalogue")}
              </Button>
            </div>
          </div>

          <aside className="space-y-4">
            {department ? (
              <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]">
                <div className="relative aspect-[16/9] bg-surface-muted">
                  <Image
                    src={department.cardImage}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 320px"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold-700 rtl:tracking-normal rtl:normal-case">
                    {t(messages, "common.department")}
                  </p>
                  <p className="mt-1.5 font-serif text-base font-bold text-brand-950">
                    {localized(department.name, locale)}
                  </p>
                  <Link
                    href={`/${locale}/departments/${department.slug}`}
                    className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-gold-700 transition-colors hover:text-brand-950"
                  >
                    {t(messages, "common.discover")}
                    <ArrowRight aria-hidden="true" className="size-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            ) : null}

            <dl className="space-y-1 rounded-2xl border border-line bg-surface p-5 text-sm shadow-[var(--shadow-card)]">
              {facts.map((fact) => (
                <div key={fact.label} className="flex items-center gap-2 border-b border-line/70 py-2.5 last:border-0">
                  <fact.Icon aria-hidden="true" className="size-4 shrink-0 text-gold-700" />
                  <dt className="text-muted">{fact.label}</dt>
                  <dd className="ms-auto text-end font-semibold text-brand-950">{fact.value}</dd>
                </div>
              ))}
            </dl>

            <div className="rounded-2xl border border-gold-200 bg-gold-50 p-5">
              <p className="font-serif text-base font-bold text-brand-950">
                {t(messages, "faq.stillQuestions")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {t(messages, "faq.stillQuestionsText")}
              </p>
              <Link
                href={`/${locale}/contact?department=${program.department}`}
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-gold-700 transition-colors hover:text-brand-950"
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
