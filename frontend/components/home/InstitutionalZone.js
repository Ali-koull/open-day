import { FlaskConical, Landmark } from "lucide-react";
import DeanMessage from "@/components/home/DeanMessage";
import SectionHeading from "@/components/ui/SectionHeading";
import { localized, t } from "@/lib/i18n";

export default function InstitutionalZone({ faculty, locale, messages }) {
  const intro = localized(faculty.intro, locale);
  const history = localized(faculty.history, locale);
  const labs = localized(faculty.infrastructures, locale)
    .split(" · ")
    .map((item) => item.trim())
    .filter(Boolean);
  const figures = faculty.figures || [];
  const hasDean = Boolean(localized(faculty.deanMessage, locale));

  if (!intro && !history && !labs.length && !figures.length && !hasDean) return null;

  return (
    <div className="space-y-12 lg:space-y-16">
      <section
        id="institution"
        aria-labelledby="institution-title"
        className="grid scroll-mt-28 gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch"
      >
        <div className="flex flex-col rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8 lg:p-10">
          <SectionHeading
            eyebrow={t(messages, "home.institutionEyebrow")}
            title={t(messages, "home.facultyPresentationTitle")}
            subtitle={intro || undefined}
            titleId="institution-title"
          />
          {history ? (
            <div className="mt-7 flex items-start gap-4 rounded-2xl border border-gold-200 bg-gold-50/70 p-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-gold-700 shadow-sm">
                <Landmark aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h3 className="font-serif text-base font-bold text-brand-950">
                  {t(messages, "faculty.historyTitle")}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{history}</p>
              </div>
            </div>
          ) : null}
        </div>

        {hasDean ? <DeanMessage faculty={faculty} locale={locale} messages={messages} /> : null}
      </section>

      {figures.length ? (
        <section
          aria-labelledby="figures-title"
          className="rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8"
        >
          <div>
            <p className="eyebrow">{t(messages, "home.institutionEyebrow")}</p>
            <h2
              id="figures-title"
              className="mt-2 font-serif text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl"
            >
              {t(messages, "faculty.keyFigures")}
            </h2>
          </div>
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

      {labs.length ? (
        <section
          aria-labelledby="labs-title"
          className="on-dark relative overflow-hidden rounded-3xl bg-brand-950 p-6 text-white shadow-[var(--shadow-elevated)] sm:p-8 lg:p-10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -end-20 size-72 rounded-full border-[28px] border-gold-500/10"
          />
          <div className="relative flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-gold-400/30 bg-gold-500/10 text-gold-300">
              <FlaskConical aria-hidden="true" className="size-6" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-300 rtl:tracking-normal rtl:normal-case">
                {t(messages, "home.labsEyebrow")}
              </p>
              <h2
                id="labs-title"
                className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                {t(messages, "home.infrastructuresTitle")}
              </h2>
            </div>
          </div>
          <ol className="relative mt-7 grid gap-x-10 md:grid-cols-2">
            {labs.map((lab, index) => (
              <li
                key={lab}
                className="flex items-baseline gap-4 border-t border-white/10 py-4 text-sm leading-relaxed text-brand-100"
              >
                <span className="font-serif text-sm font-bold text-gold-400" dir="ltr">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{lab}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
