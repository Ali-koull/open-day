import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { localized } from "@/lib/i18n";
import { formatShortDate } from "@/lib/utils";

export default function NewsCard({ item, locale, href, readMoreLabel }) {
  const title = localized(item.title, locale);
  const summary = localized(item.summary, locale);
  const date = item.publishDate ? formatShortDate(item.publishDate, locale) : "";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-hub)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-muted">
        <Image
          src={item.coverImage}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        {date ? (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-gold-700">
            <CalendarDays aria-hidden="true" className="size-3.5" />
            {date}
          </p>
        ) : null}
        <h3 className="mt-2.5 font-serif text-lg font-bold leading-snug text-brand-950">
          <Link href={href} className="transition-colors hover:text-brand-700">
            {title}
          </Link>
        </h3>
        {summary ? (
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
            {summary}
          </p>
        ) : (
          <span className="flex-1" />
        )}
        <Link
          href={href}
          className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand-700 transition-colors hover:text-brand-950"
        >
          {readMoreLabel}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}
