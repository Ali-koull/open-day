import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  FlaskConical,
  Landmark,
  Quote,
  Users,
} from "lucide-react";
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

  const intro = localized(faculty.intro, locale);
  const mission = localized(faculty.mission, locale);
  const history = localized(faculty.history, locale);
  const studentLife = localized(faculty.studentLife, locale);
  const deanMessage = localized(faculty.deanMessage, locale);
  const deanName = localized(faculty.deanName, locale);
  const infrastructures = localized(faculty.infrastructures, locale)
    .split(" · ")
    .map((item) => item.trim())
    .filter(Boolean);
  const figures = faculty.figures || [];
  const values = (faculty.values || []).map((value) => localized(value, locale)).filter(Boolean);
  const deanParagraphs = deanMessage
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);

  const infoBlocks = [
    history
      ? {
          Icon: Landmark,
          title: t(messages, "faculty.historyTitle"),
          body: <p className="mt-2 text-sm leading-relaxed text-muted">{history}</p>,
        }
      : null,
    infrastructures.length
      ? {
          Icon: FlaskConical,
          title: t(messages, "faculty.infrastructuresTitle"),
          body: (
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              {infrastructures.map((lab) => (
                <li key={lab} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500" />
                  <span>{lab}</span>
                </li>
              ))}
            </ul>
          ),
        }
      : null,
    studentLife
      ? {
          Icon: Users,
          title: t(messages, "faculty.studentLifeTitle"),
          body: <p className="mt-2 text-sm leading-relaxed text-muted">{studentLife}</p>,
        }
      : null,
  ].filter(Boolean);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "faculty.eyebrow")}
        title={localized(faculty.name, locale)}
        subtitle={localized(faculty.subtitle, locale) || t(messages, "faculty.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.faculty") }]}
      >
        <div className="flex flex-wrap gap-3">
          <Button href={`/${locale}/departments`}>
            {t(messages, "nav.departments")}
            <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
          </Button>
          <Button href={`/${locale}/programs`} variant="secondary">
            {t(messages, "nav.programs")}
          </Button>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:space-y-20 lg:px-8">
        <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="eyebrow">{t(messages, "home.facultySubLabel")}</p>
            <h2 className="mt-3 font-serif text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
              {t(messages, "home.facultyPresentationTitle")}
            </h2>
            <div aria-hidden="true" className="mt-5 h-1 w-16 rounded-full bg-gold-500" />
            {intro ? (
              <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{intro}</p>
            ) : null}
            {mission ? (
              <div className="mt-5">
                <h3 className="font-serif text-lg font-bold text-brand-950">
                  {t(messages, "faculty.missionTitle")}
                </h3>
                <p className="mt-1.5 text-base leading-relaxed text-muted">{mission}</p>
              </div>
            ) : null}
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-surface-muted shadow-[var(--shadow-hub)]">
            <Image
              src={faculty.buildingImage}
              alt={t(messages, "home.hubBuildingAlt")}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-950/70 to-transparent"
            />
            <p className="absolute bottom-4 start-5 text-xs font-bold uppercase tracking-[0.16em] text-gold-200 rtl:tracking-normal rtl:normal-case">
              {t(messages, "home.hubFounded")}
            </p>
          </div>
        </section>

        {figures.length ? (
          <section
            aria-labelledby="figures-title"
            className="rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8"
          >
            <p className="eyebrow">{t(messages, "faculty.eyebrow")}</p>
            <h2
              id="figures-title"
              className="mt-2 font-serif text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl"
            >
              {t(messages, "faculty.keyFigures")}
            </h2>
            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {figures.map((figure, index) => (
                <div
                  key={`${figure.value}-${index}`}
                  className="flex flex-col-reverse gap-1.5 rounded-2xl border border-line bg-ivory p-5"
                >
                  <dt className="text-xs font-semibold leading-snug text-muted">
                    {localized(figure.label, locale)}
                  </dt>
                  <dd className="font-serif text-3xl font-bold leading-none text-brand-900">
                    {figure.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {infoBlocks.length || values.length ? (
          <section className="grid gap-5 md:grid-cols-2">
            {infoBlocks.map((block) => (
              <div
                key={block.title}
                className="rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7"
              >
                <span className="grid size-11 place-items-center rounded-xl border border-brand-100 bg-brand-50 text-brand-800">
                  <block.Icon aria-hidden="true" className="size-5" />
                </span>
                <h2 className="mt-4 font-serif text-lg font-bold text-brand-950">{block.title}</h2>
                {block.body}
              </div>
            ))}
            {values.length ? (
              <div className="rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7">
                <span className="grid size-11 place-items-center rounded-xl border border-gold-200 bg-gold-50 text-gold-700">
                  <Award aria-hidden="true" className="size-5" />
                </span>
                <h2 className="mt-4 font-serif text-lg font-bold text-brand-950">
                  {t(messages, "faculty.valuesTitle")}
                </h2>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                  {values.map((value) => (
                    <li key={value} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-gold-500" />
                      <span>{value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        ) : null}

        {deanMessage ? (
          <section
            id="dean-message"
            aria-labelledby="dean-message-title"
            className="on-dark relative scroll-mt-28 overflow-hidden rounded-3xl bg-brand-950 p-6 text-white shadow-[var(--shadow-elevated)] sm:p-8 lg:p-10"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -end-20 -top-24 size-80 rounded-full border-[30px] border-gold-500/10"
            />
            <Quote
              aria-hidden="true"
              className="pointer-events-none absolute end-8 top-8 size-20 text-gold-500/15"
            />
            <div className="relative grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-12">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-300 rtl:tracking-normal rtl:normal-case">
                  {t(messages, "faculty.eyebrow")}
                </p>
                <h2
                  id="dean-message-title"
                  className="mt-2 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl"
                >
                  {t(messages, "faculty.deanTitle")}
                </h2>
                <div aria-hidden="true" className="mt-5 h-1 w-14 rounded-full bg-gold-500" />
                <div className="mt-7 flex items-center gap-3">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-gold-400/50 bg-gold-500 font-serif text-base font-bold text-brand-950">
                    {initials(deanName)}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{deanName}</p>
                    <p className="text-xs text-gold-200">{t(messages, "home.deanRole")}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4 border-t border-white/10 pt-7 text-sm leading-relaxed text-brand-50 sm:text-base lg:border-s lg:border-t-0 lg:ps-12 lg:pt-0">
                {deanParagraphs.map((paragraph, index) => (
                  <p key={index} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section aria-labelledby="faculty-departments-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">{t(messages, "home.hubEyebrow")}</p>
              <h2
                id="faculty-departments-title"
                className="mt-2 font-serif text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl"
              >
                {t(messages, "departments.title")}
              </h2>
            </div>
            <Link
              href={`/${locale}/departments`}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-gold-700 transition-colors hover:text-brand-950"
            >
              {t(messages, "common.viewAll")}
              <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
            </Link>
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {departments.map((department) => (
              <li key={department.slug} className="dept-scope h-full">
                <Link
                  href={`/${locale}/departments/${department.slug}`}
                  style={{ "--accent": department.accentColor }}
                  className="group relative flex h-full min-h-24 items-center gap-3 overflow-hidden rounded-2xl border border-line bg-surface p-4 ps-5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-[var(--shadow-hub)]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 w-1 bg-[var(--accent)]"
                  />
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ivory font-serif text-sm font-bold text-brand-900">
                    {String(department.order || 0).padStart(2, "0")}
                  </span>
                  <span className="flex-1 text-sm font-bold leading-snug text-brand-950">
                    {localized(department.name, locale)}
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)] rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
          {departments.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-line bg-surface px-6 py-10 text-center text-sm text-muted">
              {t(messages, "common.empty")}
            </p>
          ) : null}
        </section>
      </div>
    </>
  );
}
