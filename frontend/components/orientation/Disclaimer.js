import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function Disclaimer({ messages, className }) {
  return (
    <div
      role="note"
      className={cn(
        "rounded-xl border border-gold-200 bg-gold-50 p-4 text-sm leading-relaxed text-brand-950",
        className,
      )}
    >
      <p className="font-bold">{t(messages, "common.notice")}</p>
      <p className="mt-1">{t(messages, "orientation.disclaimer")}</p>
    </div>
  );
}
