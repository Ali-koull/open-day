import Image from "next/image";
import { ArrowDown, CalendarClock, CalendarDays, MapPin, Phone } from "lucide-react";
import Button from "@/components/ui/Button";
import { localized, t } from "@/lib/i18n";

export default function HeroBanner({ faculty, departmentCount = 0, locale, messages }) {
  const slogan = localized(faculty.slogan, locale);
  const address = localized(faculty.contacts?.address, locale);
  const phone = faculty.contacts?.phone;
  const figures = (faculty.figures || []).slice(0, 2);

  const stats = [
    departmentCount > 0
      ? { value: String(departmentCount), label: t(messages, "faculty.departments") }
      : null,
    ...figures.map((figure) => ({
      value: figure.value,
      label: localized(figure.label, locale),
    })),
  ].filter((item) => item && item.value && item.label);

  return (
    <section className="on-dark relative isolate overflow-hidden bg-brand-950 text-white">
      <Image
        src={faculty.heroImage}
        alt=""
        fill
        priority
        unoptimized
        sizes="100vw"
        className="object-cover opacity-60"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-brand-950/65" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/70 to-brand-950/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-gold-700 via-gold-400 to-gold-700"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-brand-950/50 px-3.5 py-1.5 text-xs font-semibold text-gold-100 backdrop-blur">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-gold-400" />
              {t(messages, "home.heroBadge")}
            </p>
            <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
              {t(messages, "home.heroTitle")}
            </h1>
            <div aria-hidden="true" className="mt-5 h-1 w-20 rounded-full bg-gold-500" />
            <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-100 sm:text-lg">
              {t(messages, "home.heroSubtitle")}
            </p>
            {slogan ? (
              <p className="mt-3 font-serif text-base italic text-gold-200">{slogan}</p>
            ) : null}
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="#faculty-hub" size="lg">
                {t(messages, "home.heroCta")}
                <ArrowDown aria-hidden="true" className="size-4" />
              </Button>
              <Button href={`/${locale}/open-day`} size="lg" variant="onDark">
                <CalendarDays aria-hidden="true" className="size-4" />
                {t(messages, "home.heroSecondary")}
              </Button>
            </div>
          </div>

          {stats.length ? (
            <aside
              aria-label={t(messages, "faculty.keyFigures")}
              className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-[var(--shadow-hub)] backdrop-blur-md sm:p-7"
            >
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-300 rtl:tracking-normal rtl:normal-case">
                {t(messages, "faculty.keyFigures")}
              </p>
              <dl className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                {stats.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col-reverse gap-1 rounded-2xl border border-white/10 bg-brand-950/40 px-4 py-3.5 lg:flex-row lg:items-baseline lg:justify-between lg:gap-4 lg:px-5"
                  >
                    <dt className="text-xs font-semibold text-brand-200">{item.label}</dt>
                    <dd className="font-serif text-3xl font-bold leading-none text-white">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 border-t border-white/10 pt-4 text-xs font-semibold uppercase tracking-[0.16em] text-gold-300 rtl:tracking-normal rtl:normal-case">
                {t(messages, "home.hubFounded")}
              </p>
            </aside>
          ) : null}
        </div>
      </div>

      <div className="relative border-t border-white/10 bg-brand-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5 text-xs font-medium text-brand-100 sm:px-6 lg:px-8">
          <span className="inline-flex min-h-11 items-center gap-1.5 text-gold-200 sm:min-h-9">
            <CalendarClock aria-hidden="true" className="size-3.5 shrink-0" />
            {t(messages, "openDay.dateTbd")}
          </span>
          {address ? (
            <span className="inline-flex min-h-11 items-center gap-1.5 sm:min-h-9">
              <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-gold-400" />
              {address}
            </span>
          ) : null}
          {phone ? (
            <a
              href={`tel:${String(phone).replace(/[^\d+]/g, "")}`}
              className="inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-white sm:min-h-9"
            >
              <Phone aria-hidden="true" className="size-3.5 shrink-0 text-gold-400" />
              <span dir="ltr">{phone}</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
