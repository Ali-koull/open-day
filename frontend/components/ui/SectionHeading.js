import { cn } from "@/lib/utils";

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "start",
  className,
  titleId,
  children,
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2
        id={titleId}
        className="font-serif text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl"
      >
        {title}
      </h2>
      {subtitle ? (
        <p className="max-w-3xl text-base leading-relaxed text-muted">{subtitle}</p>
      ) : null}
      {children}
    </div>
  );
}
