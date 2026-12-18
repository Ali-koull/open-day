import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, Building2, FlaskConical, Users } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import { getDepartmentsData, getFacultyData } from "@/lib/data";
import { localized, getMessages, t } from "@/lib/i18n";
import { initials } from "@/lib/utils";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "faculty.title"), description: t(messages, "faculty.subtitle") };
}

export default async function FacultyPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const [faculty, departments] = await Promise.all([getFacultyData(locale), getDepartmentsData(locale)]);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "faculty.eyebrow")}
        title={localized(faculty.name, locale)}
        subtitle={localized(faculty.subtitle, locale) || t(messages, "faculty.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.faculty") }]}
      />

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        <section className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h2 className="text-2xl font-extrabold text-brand-950">{t(messages, "faculty.missionTitle")}</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {localized(faculty.intro, locale)}
            </p>
            {localized(faculty.mission, locale) ? (
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {localized(faculty.mission, locale)}
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={`/${locale}/departments`}>
                {t(messages, "nav.departments")}
                <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
              </Button>
              <Button href={`/${locale}/programs`} variant="secondary">
                {t(messages, "nav.programs")}
              </Button>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200 bg-brand-50 shadow-[var(--shadow-hub)]">
            <Image
              src={faculty.buildingImage}
              alt={t(messages, "home.hubBuildingAlt")}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </section>

        {faculty.figures.length ? (
          <section aria-labelledby="figures-title">
            <h2 id="figures-title" className="text-xl font-extrabold text-brand-950">
              {t(messages, "faculty.keyFigures")}
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {faculty.figures.map((figure) => (
                <div key={figure.value} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <dd className="text-3xl font-black text-brand-800">{figure.value}</dd>
                  <dt className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {localized(figure.label, locale)}
                  </dt>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {(() => {
          const infoBlocks = [
            {
              Icon: Building2,
              title: t(messages, "faculty.infrastructuresTitle"),
              text: localized(faculty.infrastructures, locale),
            },
            {
              Icon: Users,
              title: t(messages, "faculty.studentLifeTitle"),
              text: localized(faculty.studentLife, locale),
            },
            {
              Icon: BookOpen,
              title: t(messages, "faculty.historyTitle"),
              text: localized(faculty.history, locale),
            },
          ].filter((block) => block.text);
          const hasValues = faculty.values.length > 0;
          if (!infoBlocks.length && !hasValues) return null;
          return (
            <section className="grid gap-5 md:grid-cols-2">
              {infoBlocks.map((block) => (
                <InfoBlock key={block.title} {...block} />
              ))}
              {hasValues ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Award aria-hidden="true" className="size-5" />
                  </span>
                  <h2 className="mt-3 text-lg font-bold text-brand-950">{t(messages, "faculty.valuesTitle")}</h2>
                  <ul className="mt-3 grid gap-2 text-sm text-slate-600">
                    {faculty.values.map((value) => (
                      <li key={localized(value, locale)} className="flex items-center gap-2">
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-500" />
                        {localized(value, locale)}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          );
        })()}

        {localized(faculty.deanMessage, locale) || faculty.deanName ? (
          <section
            id="dean-message"
            className="scroll-mt-28 rounded-3xl border border-brand-100 bg-brand-50 p-6 sm:p-8"
          >
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">
              {t(messages, "faculty.deanTitle")}
            </h2>
            <div className="mt-4 grid gap-6 lg:grid-cols-[auto_1fr] lg:items-start">
              <span className="grid size-16 place-items-center rounded-2xl bg-brand-700 text-lg font-black text-white">
                {initials(faculty.deanName)}
              </span>
              <div>
                {localized(faculty.deanMessage, locale) ? (
                  <p className="text-base italic leading-relaxed whitespace-pre-line text-brand-950">
                    “{localized(faculty.deanMessage, locale)}”
                  </p>
                ) : null}
                <p className="mt-3 text-sm font-bold text-brand-950">{faculty.deanName}</p>
                <p className="text-xs text-slate-500">{t(messages, "home.deanRole")}</p>
              </div>
            </div>
          </section>
        ) : null}

        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-xl font-extrabold text-brand-950">{t(messages, "departments.title")}</h2>
            <Link
              href={`/${locale}/departments`}
              className="text-sm font-semibold text-brand-700 hover:text-brand-900"
            >
              {t(messages, "common.viewAll")}
            </Link>
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((department) => (
              <li key={department.slug}>
                <Link
                  href={`/${locale}/departments/${department.slug}`}
                  className="dept-scope flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-[var(--accent)]"
                  style={{ "--accent": department.accentColor }}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-10 place-items-center rounded-lg text-white"
                    style={{ backgroundColor: department.accentColor }}
                  >
                    <FlaskConical className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-brand-950">{localized(department.name, locale)}</p>
                    {localized(department.tagline, locale) ? (
                      <p className="line-clamp-1 text-xs text-slate-500">
                        {localized(department.tagline, locale)}
                      </p>
                    ) : null}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function InfoBlock({ Icon, title, text }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h2 className="mt-3 text-lg font-bold text-brand-950">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
    </div>
  );
}
