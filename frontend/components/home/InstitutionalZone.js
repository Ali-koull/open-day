import { BookOpenCheck, Building2, Users } from "lucide-react";
import DeanMessage from "@/components/home/DeanMessage";
import SectionHeading from "@/components/ui/SectionHeading";
import { localized, t } from "@/lib/i18n";

export default function InstitutionalZone({ faculty, locale, messages }) {
  return (
    <section aria-labelledby="institution-title" className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start">
      <div>
        <SectionHeading
          eyebrow={t(messages, "home.hubEyebrow")}
          title={t(messages, "home.facultyPresentationTitle")}
          subtitle={localized(faculty.intro, locale)}
        />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Feature
            Icon={Building2}
            title={t(messages, "home.infrastructuresTitle")}
            text={localized(faculty.infrastructures, locale)}
          />
          <Feature
            Icon={Users}
            title={t(messages, "home.studentLifeTitle")}
            text={localized(faculty.studentLife, locale)}
          />
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {faculty.figures.map((figure) => (
            <div key={figure.value} className="rounded-xl border border-slate-200 bg-white p-4 text-center">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {localized(figure.label, locale)}
              </dt>
              <dd className="mt-1 text-xl font-black text-brand-800">{figure.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="lg:pt-4">
        <DeanMessage faculty={faculty} locale={locale} messages={messages} />
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-brand-950">
            <BookOpenCheck aria-hidden="true" className="size-4 text-brand-500" />
            {t(messages, "faculty.missionTitle")}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {localized(faculty.mission, locale)}
          </p>
          <h3 id="institution-title" className="sr-only">
            {t(messages, "home.facultyPresentationTitle")}
          </h3>
        </div>
      </div>
    </section>
  );
}

function Feature({ Icon, title, text }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <span className="grid size-9 place-items-center rounded-lg bg-brand-50 text-brand-700">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <p className="mt-3 text-sm font-bold text-brand-950">{title}</p>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{text}</p>
    </div>
  );
}
