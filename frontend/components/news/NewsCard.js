import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { localized } from "@/lib/i18n";
import { formatShortDate } from "@/lib/utils";

export default function NewsCard({ item, locale, href, readMoreLabel }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[var(--shadow-card)] transition-transform hover:-translate-y-0.5">
      <Link href={href} className="relative block aspect-[16/9] overflow-hidden bg-slate-100">
        <Image
          src={item.coverImage}
          alt={localized(item.title, locale)}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <CalendarDays aria-hidden="true" className="size-3.5" />
          {formatShortDate(item.publishDate, locale)}
        </p>
        <h3 className="mt-2 text-base font-bold leading-snug text-brand-950">
          <Link href={href} className="hover:text-brand-700">
            {localized(item.title, locale)}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
          {localized(item.summary, locale)}
        </p>
        <Link
          href={href}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900"
        >
          {readMoreLabel}
          <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
        </Link>
      </div>
    </article>
  );
}
