"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import { locales, localeMeta, swapLocaleInPath } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const tones = {
  light: {
    active: "bg-brand-900 text-white",
    idle: "text-muted hover:bg-brand-50 hover:text-brand-900",
  },
  dark: {
    active: "bg-gold-500 text-brand-950 focus-on-gold",
    idle: "text-brand-200 hover:bg-white/10 hover:text-white",
  },
};

const sizes = {
  sm: "min-h-11 min-w-11 px-2.5 text-xs",
  lg: "min-h-11 min-w-12 px-3 text-sm",
};

export default function LanguageSwitcher({
  locale,
  label = "Language",
  compact = false,
  tone = "light",
  size = "sm",
}) {
  const pathname = usePathname();
  const palette = tones[tone] || tones.light;

  return (
    <div className="flex items-center gap-1" role="group" aria-label={label}>
      {!compact ? (
        <Languages
          aria-hidden="true"
          className={cn("size-4", tone === "dark" ? "text-brand-200" : "text-muted")}
        />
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
            title={localeMeta[item].label}
            className={cn(
              "inline-flex items-center justify-center rounded-md font-bold transition-colors",
              sizes[size] || sizes.sm,
              active ? palette.active : palette.idle,
            )}
          >
            {localeMeta[item].short}
          </Link>
        );
      })}
    </div>
  );
}
