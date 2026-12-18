import { cn } from "@/lib/utils";

export default function Card({ as: Tag = "div", className, children, ...props }) {
  return (
    <Tag
      className={cn(
        "rounded-2xl border border-line bg-white shadow-[var(--shadow-card)]",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function CardBody({ className, children }) {
  return <div className={cn("p-5 sm:p-6", className)}>{children}</div>;
}

export function CardTitle({ as: Tag = "h3", className, children }) {
  return (
    <Tag
      className={cn(
        "font-serif text-lg font-bold leading-snug tracking-tight text-brand-950",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
