import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  HelpCircle,
  Mail,
  MapPin,
} from "lucide-react";
import { t } from "@/lib/i18n";

const tiles = [
  {
    key: "quickPrograms",
    descKey: "quickProgramsDesc",
    href: "/programs",
    Icon: GraduationCap,
  },
  {
    key: "quickOrientation",
    descKey: "quickOrientationDesc",
    href: "/orientation",
    Icon: ClipboardList,
  },
  {
    key: "quickOpenDay",
    descKey: "quickOpenDayDesc",
    href: "/open-day",
    Icon: CalendarDays,
  },
  {
    key: "quickAccessMap",
    descKey: "quickAccessMapDesc",
    href: "/access",
    Icon: MapPin,
  },
  {
    key: "quickFaq",
    descKey: "quickFaqDesc",
    href: "/faq",
    Icon: HelpCircle,
  },
  {
    key: "quickContact",
    descKey: "quickContactDesc",
    href: "/contact",
    Icon: Mail,
  },
];

export default function QuickAccess({ locale, messages }) {
  return (
    <section aria-labelledby="quick-access-title">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">{t(messages, "home.quickAccessEyebrow")}</p>
        <h2
          id="quick-access-title"
          className="mt-3 font-serif text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl"
        >
          {t(messages, "home.quickAccessTitle")}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          {t(messages, "home.quickAccessSubtitle")}
        </p>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
        {tiles.map(({ key, descKey, href, Icon }) => (
          <li key={key} className="h-full">
            <Link
              href={`/${locale}${href}`}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-gold-300 hover:shadow-[var(--shadow-hub)] sm:p-5"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gold-500 transition-transform duration-300 group-hover:scale-x-100 rtl:origin-right"
              />
              <span className="grid size-11 place-items-center rounded-xl border border-brand-100 bg-brand-50 text-brand-800 transition-colors duration-300 group-hover:border-brand-900 group-hover:bg-brand-900 group-hover:text-gold-300">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-4 font-serif text-base font-bold leading-snug text-brand-950">
                {t(messages, `home.${key}`)}
              </h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">
                {t(messages, `home.${descKey}`)}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-gold-700 transition-colors group-hover:text-brand-900">
                {t(messages, "common.learnMore")}
                <ArrowRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
