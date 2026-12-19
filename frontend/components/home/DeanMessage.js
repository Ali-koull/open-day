import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { localized, t } from "@/lib/i18n";
import { initials } from "@/lib/utils";

export default function DeanMessage({ faculty, locale, messages }) {
  const message = localized(faculty.deanMessage, locale);
  const paragraphs = message
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  const excerpt = paragraphs[0] || "";
  const hasMore = paragraphs.length > 1 || message.length > excerpt.length;
  const deanName = localized(faculty.deanName, locale);

  if (!excerpt) return null;

  return (
    <article
      aria-labelledby="dean-title"
      className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-brand-950 p-6 text-white shadow-[var(--shadow-elevated)] sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-12 -top-12 size-44 rounded-full border-[22px] border-gold-500/15"
      />
      <Quote
        aria-hidden="true"
        className="pointer-events-none absolute end-5 top-5 size-14 text-gold-500/25"
      />

      <p
        id="dean-title"
        className="relative text-xs font-bold uppercase tracking-[0.18em] text-gold-300 rtl:tracking-normal rtl:normal-case"
      >
        {t(messages, "home.deanTitle")}
      </p>

      <blockquote className="relative mt-5 flex-1">
        <p className="line-clamp-6 font-serif text-lg italic leading-relaxed text-brand-50 sm:text-xl">
          “{excerpt}”
        </p>
      </blockquote>

      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold-400/50 bg-gold-500 font-serif text-sm font-bold text-brand-950">
            {initials(deanName)}
          </span>
          <div>
            <p className="text-sm font-bold text-white">{deanName}</p>
            <p className="text-xs text-gold-200">{t(messages, "home.deanRole")}</p>
          </div>
        </div>
        {hasMore ? (
          <Link
            href={`/${locale}/faculty#dean-message`}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-gold-300 underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            {t(messages, "home.deanReadMore")}
            <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}
