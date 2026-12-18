import Image from "next/image";
import Link from "next/link";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function Logo({
  locale,
  messages,
  tone = "onLight",
  showText = true,
  priority = false,
  className,
}) {
  const onDark = tone === "onDark";
  const faculty = t(messages, "meta.faculty");
  const university = t(messages, "meta.university");

  return (
    <Link
      href={`/${locale}`}
      aria-label={`${faculty} — ${university}`}
      className={cn("group flex min-h-11 shrink-0 items-center gap-3", className)}
    >
      <Image
        src="/brand/fs-logo-dark.png"
        alt=""
        width={270}
        height={271}
        priority={priority}
        className={cn(
          "size-11 shrink-0 object-contain",
          onDark && "brightness-0 invert",
        )}
      />
      {showText ? (
        <span className="flex min-w-0 flex-col leading-tight">
          <span
            className={cn(
              "truncate font-serif text-base font-bold tracking-tight sm:text-lg",
              onDark ? "text-white" : "text-brand-950",
            )}
          >
            {faculty}
          </span>
          <span
            className={cn(
              "hidden truncate text-[11px] font-medium sm:block",
              onDark ? "text-brand-200" : "text-muted",
            )}
          >
            {university}
          </span>
        </span>
      ) : null}
    </Link>
  );
}
