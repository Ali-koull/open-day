"use client";

import { Scale } from "lucide-react";
import { toast } from "sonner";
import { useCompareSelection } from "@/hooks/useCompareSelection";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function CompareToggle({ slug, messages, className }) {
  const { selected, toggle } = useCompareSelection();
  const active = selected.includes(slug);

  const onClick = () => {
    const result = toggle(slug);
    if (!result.ok) toast.error(t(messages, "common.compareLimit"));
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors",
        active
          ? "border-brand-700 bg-brand-700 text-white"
          : "border-slate-300 bg-white text-slate-700 hover:border-brand-400 hover:text-brand-800",
        className,
      )}
    >
      <Scale aria-hidden="true" className="size-4" />
      {active ? t(messages, "common.compareRemove") : t(messages, "common.compareAdd")}
    </button>
  );
}
