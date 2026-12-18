import Link from "next/link";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "focus-on-gold bg-gold-500 text-brand-950 shadow-sm hover:bg-gold-400",
  navy: "focus-on-dark bg-brand-900 text-white hover:bg-brand-800",
  secondary:
    "border border-line bg-white text-brand-900 hover:border-brand-400 hover:bg-brand-50",
  ghost: "text-brand-900 hover:bg-surface-muted",
  outline:
    "border border-brand-900/20 bg-transparent text-brand-900 hover:border-brand-400 hover:bg-white",
  danger: "focus-on-dark bg-red-700 text-white hover:bg-red-800",
  accent: "focus-on-dark bg-[var(--accent)] text-white hover:opacity-90",
  onDark: "focus-on-dark border border-white/25 bg-white/10 text-white hover:bg-white/20",
};

const sizes = {
  sm: "min-h-11 gap-1.5 px-3.5 py-2 text-sm",
  md: "min-h-11 gap-2 px-4 py-2.5 text-sm",
  lg: "min-h-12 gap-2 px-6 py-3 text-base",
};

export default function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}) {
  const classes = cn(
    "inline-flex items-center justify-center rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant] || variants.primary,
    sizes[size] || sizes.md,
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
