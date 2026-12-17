import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export default function Breadcrumbs({ items, locale, homeLabel = "Home" }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 text-slate-500">
        <li>
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-1.5 rounded py-1 hover:text-brand-700"
          >
            <Home aria-hidden="true" className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{homeLabel}</span>
          </Link>
        </li>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              <ChevronRight aria-hidden="true" className="size-3.5 text-slate-300 rtl:rotate-180" />
              {item.href && !last ? (
                <Link href={item.href} className="rounded py-1 hover:text-brand-700">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="font-medium text-slate-700">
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
