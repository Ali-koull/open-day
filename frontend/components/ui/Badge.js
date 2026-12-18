import { cn } from "@/lib/utils";

const tones = {
  brand: "border-brand-200/80 bg-brand-50 text-brand-900",
  neutral: "border-line bg-surface-muted text-muted",
  gold: "border-gold-200 bg-gold-50 text-gold-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-gold-200 bg-gold-50 text-brand-950",
  danger: "border-red-200 bg-red-50 text-red-800",
  accent:
    "border-[color-mix(in_srgb,var(--accent)_30%,white)] bg-[color-mix(in_srgb,var(--accent)_12%,white)] text-[var(--accent)]",
};

export default function Badge({ tone = "brand", className, children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        tones[tone] || tones.brand,
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
