import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export default function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-white/70 px-6 py-14 text-center",
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-full border border-gold-200 bg-gold-50 text-gold-700">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <p className="font-serif text-lg font-bold text-brand-950">{title}</p>
      {description ? (
        <p className="max-w-md text-sm leading-relaxed text-muted">{description}</p>
      ) : null}
      {action}
    </div>
  );
}
