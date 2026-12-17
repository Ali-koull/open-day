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
  return (
    <article
      ref={innerRef}
      className="dept-scope group relative h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-hub)] focus-within:-translate-y-1 focus-within:shadow-[var(--shadow-hub)]"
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
        className="flex h-full flex-col outline-none"
        aria-label={`${t(messages, "common.discover")} — ${localized(department.name, locale)}`}
      >
        <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
          <Image
            src={department.cardImage}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 1024px) 50vw, 22vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute bottom-2 end-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
            {String(department.order).padStart(2, "0")}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <h3 className="text-base font-extrabold leading-snug text-brand-950 group-hover:text-[var(--accent)]">
            {localized(department.name, locale)}
          </h3>
          <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
            {localized(department.tagline, locale)}
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)]">
            {t(messages, "common.discover")}
            <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
          </span>
        </div>
      </Link>
    </article>
  );
}
