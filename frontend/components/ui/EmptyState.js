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
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center",
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-full bg-white text-brand-500 shadow-sm">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <p className="text-base font-bold text-brand-950">{title}</p>
      {description ? <p className="max-w-md text-sm text-slate-600">{description}</p> : null}
      {action}
    </div>
  );
}
