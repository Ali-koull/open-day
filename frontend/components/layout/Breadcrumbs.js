import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

const navLabels = {
  fr: "Fil d'Ariane",
  ar: "مسار التنقل",
  en: "Breadcrumb",
};

export default function Breadcrumbs({ items, locale, homeLabel = "Home" }) {
  return (
    <nav aria-label={navLabels[locale] || navLabels.fr} className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-muted">
        <li>
          <Link
            href={`/${locale}`}
            className="inline-flex min-h-9 items-center gap-1.5 rounded px-0.5 transition-colors hover:text-brand-900"
          >
            <Home aria-hidden="true" className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{homeLabel}</span>
          </Link>
        </li>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              <ChevronRight
                aria-hidden="true"
                className="size-3.5 text-line rtl:rotate-180"
              />
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-9 items-center rounded px-0.5 transition-colors hover:text-brand-900"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className="inline-flex min-h-9 items-center font-medium text-brand-900"
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
