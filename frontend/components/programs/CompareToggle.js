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
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors",
        active
          ? "focus-on-dark border-brand-900 bg-brand-900 text-white hover:bg-brand-800"
          : "border-line bg-surface text-brand-900 hover:border-gold-400 hover:bg-ivory",
        className,
      )}
    >
      <Scale aria-hidden="true" className="size-4" />
      {active ? t(messages, "common.compareRemove") : t(messages, "common.compareAdd")}
    </button>
  );
}
