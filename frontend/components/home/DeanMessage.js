import { Quote } from "lucide-react";
import { localized, t } from "@/lib/i18n";
import { initials } from "@/lib/utils";

export default function DeanMessage({ faculty, locale, messages }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-brand-100 bg-brand-50 p-6 sm:p-8">
      <Quote aria-hidden="true" className="absolute end-5 top-5 size-16 text-brand-200/70" />
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">
        {t(messages, "home.deanTitle")}
      </p>
      <blockquote className="relative mt-4 text-base leading-relaxed text-brand-950 sm:text-lg">
        <p className="italic">“{localized(faculty.deanMessage, locale)}”</p>
      </blockquote>
      <div className="mt-6 flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-full bg-brand-700 text-sm font-black text-white">
          {initials(faculty.deanName)}
        </span>
        <div>
          <p className="text-sm font-bold text-brand-950">{faculty.deanName}</p>
          <p className="text-xs text-slate-500">{t(messages, "home.deanRole")}</p>
        </div>
      </div>
      <span
        aria-hidden="true"
        className="absolute -bottom-10 -start-10 size-32 rounded-full bg-white/60"
      />
    </div>
  );
}
