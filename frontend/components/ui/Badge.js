import { cn } from "@/lib/utils";

const tones = {
  brand: "bg-brand-50 text-brand-800 border-brand-100",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-red-50 text-red-800 border-red-200",
  accent: "bg-[color-mix(in_srgb,var(--accent)_12%,white)] text-[var(--accent)] border-[color-mix(in_srgb,var(--accent)_30%,white)]",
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
