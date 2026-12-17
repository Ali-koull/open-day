"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import { locales, localeMeta, swapLocaleInPath } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function LanguageSwitcher({ locale, label = "Language", compact = false }) {
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-1.5" role="group" aria-label={label}>
      {!compact ? (
        <Languages aria-hidden="true" className="size-4 text-slate-500" />
      ) : null}
      {locales.map((item) => {
        const active = item === locale;
        return (
          <Link
            key={item}
            href={swapLocaleInPath(pathname, item)}
            hrefLang={item}
            lang={item}
            aria-current={active ? "true" : undefined}
            className={cn(
              "rounded-md px-2 py-1 text-xs font-bold transition-colors",
              active
                ? "bg-brand-700 text-white"
                : "text-slate-600 hover:bg-brand-50 hover:text-brand-800",
            )}
            title={localeMeta[item].label}
          >
            {localeMeta[item].short}
          </Link>
        );
      })}
    </div>
  );
}
