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
    color: "bg-teal-50 text-teal-700",
  },
  {
    key: "quickOrientation",
    descKey: "quickOrientationDesc",
    href: "/orientation",
    Icon: ClipboardList,
    color: "bg-indigo-50 text-indigo-700",
  },
  {
    key: "quickAccessMap",
    descKey: "quickAccessMapDesc",
    href: "/access",
    Icon: MapPin,
    color: "bg-amber-50 text-amber-700",
  },
  {
    key: "quickFaq",
    descKey: "quickFaqDesc",
    href: "/faq",
    Icon: HelpCircle,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    key: "quickContact",
    descKey: "quickContactDesc",
    href: "/contact",
    Icon: Mail,
    color: "bg-red-50 text-red-700",
  },
  {
    key: "quickOpenDay",
    descKey: "quickOpenDayDesc",
    href: "/open-day",
    Icon: CalendarDays,
    color: "bg-violet-50 text-violet-700",
  },
];

export default function QuickAccess({ locale, messages }) {
  return (
    <section aria-labelledby="quick-access-title">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">
          {t(messages, "home.hubEyebrow")}
        </p>
        <h2
          id="quick-access-title"
          className="mt-2 text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl"
        >
          {t(messages, "home.quickAccessTitle")}
        </h2>
        <p className="mt-2 text-sm text-slate-600">{t(messages, "home.quickAccessSubtitle")}</p>
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((tile) => (
          <li key={tile.key}>
            <Link
              href={`/${locale}${tile.href}`}
              className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
            >
              <span className={`grid size-10 place-items-center rounded-xl ${tile.color}`}>
                <tile.Icon aria-hidden="true" className="size-5" />
              </span>
              <span className="mt-3 text-sm font-bold leading-snug text-brand-950">
                {t(messages, `home.${tile.key}`)}
              </span>
              <span className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
                {t(messages, `home.${tile.descKey}`)}
              </span>
              <ArrowRight
                aria-hidden="true"
                className="mt-3 size-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
