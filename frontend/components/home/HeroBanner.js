import Image from "next/image";
import { ArrowDown, CalendarDays, MapPin } from "lucide-react";
import Button from "@/components/ui/Button";
import { localized, t } from "@/lib/i18n";

export default function HeroBanner({ faculty, locale, messages }) {
  return (
    <section className="relative overflow-hidden bg-brand-950 text-white">
      <Image
        src={faculty.heroImage}
        alt=""
        fill
        priority
        unoptimized
        sizes="100vw"
        className="object-cover opacity-70"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-950/85 to-brand-900/30"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
            <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            {t(messages, "home.heroBadge")}
          </p>
          <h1 className="mt-5 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            {t(messages, "home.heroTitle")}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-100 sm:text-lg">
            {t(messages, "home.heroSubtitle")}
          </p>
          <p className="mt-2 text-sm font-medium text-brand-200">
            {localized(faculty.slogan, locale)}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="#faculty-hub" size="lg" className="bg-white text-brand-900 hover:bg-brand-50">
              {t(messages, "home.heroCta")}
              <ArrowDown aria-hidden="true" className="size-4" />
            </Button>
            <Button
              href={`/${locale}/open-day`}
              size="lg"
              className="border border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              <CalendarDays aria-hidden="true" className="size-4" />
              {t(messages, "home.heroSecondary")}
            </Button>
          </div>
          <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6">
            <Stat value="6" label={t(messages, "faculty.departments")} />
            <Stat value="18" label={t(messages, "faculty.programs")} />
            <Stat value="4 200+" label={t(messages, "faculty.students")} />
          </div>
        </div>
      </div>
      <div className="relative border-t border-white/10 bg-brand-950/60 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 text-xs text-brand-200 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-3.5" />
            21 – 22 novembre 2026
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-3.5" />
            {localized(faculty.contacts.address, locale)}
          </span>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }) {
  return (
    <div>
      <p className="text-2xl font-black text-white sm:text-3xl">{value}</p>
      <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-brand-300">
        {label}
      </p>
    </div>
  );
}
