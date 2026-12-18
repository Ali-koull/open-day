import { cn } from "@/lib/utils";

export default function Stat({
  value,
  label,
  hint,
  tone = "light",
  className,
}) {
  const onDark = tone === "dark";
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span
        className={cn(
          "font-serif text-3xl font-bold leading-none tracking-tight sm:text-4xl",
          onDark ? "text-white" : "text-brand-950",
        )}
      >
        {value}
      </span>
      <span
        className={cn(
          "text-sm font-semibold",
          onDark ? "text-gold-300" : "text-brand-900",
        )}
      >
        {label}
      </span>
      {hint ? (
        <span
          className={cn(
            "text-xs leading-relaxed",
            onDark ? "text-brand-200" : "text-muted",
          )}
        >
          {hint}
        </span>
      ) : null}
    </div>
  );
}
