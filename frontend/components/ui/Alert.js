import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  info: {
    wrap: "border-brand-200/80 bg-brand-50 text-brand-950",
    icon: "text-brand-700",
    Icon: Info,
  },
  success: {
    wrap: "border-emerald-200 bg-emerald-50 text-emerald-950",
    icon: "text-emerald-700",
    Icon: CheckCircle2,
  },
  error: {
    wrap: "border-red-200 bg-red-50 text-red-950",
    icon: "text-red-700",
    Icon: AlertCircle,
  },
  warning: {
    wrap: "border-gold-200 bg-gold-50 text-brand-950",
    icon: "text-gold-700",
    Icon: AlertCircle,
  },
};

export default function Alert({ tone = "info", title, children, className }) {
  const config = tones[tone] || tones.info;
  const Icon = config.Icon;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-xl border p-4 text-sm", config.wrap, className)}
    >
      <Icon aria-hidden="true" className={cn("mt-0.5 size-5 shrink-0", config.icon)} />
      <div>
        {title ? <p className="font-bold">{title}</p> : null}
        {children ? (
          <div className={cn(title && "mt-1", "leading-relaxed")}>{children}</div>
        ) : null}
      </div>
    </div>
  );
}
