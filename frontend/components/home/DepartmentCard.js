"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { localized, t } from "@/lib/i18n";

export default function DepartmentCard({
  department,
  locale,
  messages,
  innerRef,
  onActivate,
  onDeactivate,
}) {
  const tagline = localized(department.tagline, locale);
  const order = department.order ? String(department.order).padStart(2, "0") : "";

  return (
    <article
      ref={innerRef}
      className="dept-scope group relative h-full overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-[var(--shadow-hub)] focus-within:-translate-y-1 focus-within:shadow-[var(--shadow-hub)]"
      style={{ "--accent": department.accentColor }}
      onMouseEnter={() => onActivate?.(department.slug)}
      onMouseLeave={() => onDeactivate?.()}
      onFocus={() => onActivate?.(department.slug)}
      onBlur={() => onDeactivate?.()}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-10 h-1 bg-[var(--accent)]"
      />
      <Link
        href={`/${locale}/departments/${department.slug}`}
        className="flex h-full flex-col"
        aria-label={`${t(messages, "common.discover")} — ${localized(department.name, locale)}`}
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-surface-muted">
          <Image
            src={department.cardImage}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 1024px) 50vw, 22vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {order ? (
            <span className="absolute bottom-2 end-2 rounded-full border border-white/60 bg-white/90 px-2.5 py-0.5 font-serif text-[11px] font-bold text-brand-900 shadow-sm">
              {order}
            </span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-serif text-[1.05rem] font-bold leading-snug text-brand-950 transition-colors group-hover:text-[var(--accent)]">
            {localized(department.name, locale)}
          </h3>
          {tagline ? (
            <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-muted">
              {tagline}
            </p>
          ) : (
            <span className="flex-1" />
          )}
          <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand-800 transition-colors group-hover:text-[var(--accent)]">
            {t(messages, "common.discover")}
            <ArrowRight
              aria-hidden="true"
              className="size-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            />
          </span>
        </div>
      </Link>
    </article>
  );
}
