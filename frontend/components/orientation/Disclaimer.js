import { t } from "@/lib/i18n";

export default function Disclaimer({ messages, className }) {
  return (
    <div
      role="note"
      className={`rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900 ${className || ""}`}
    >
      <p className="font-bold">{t(messages, "common.notice")}</p>
      <p className="mt-1">{t(messages, "orientation.disclaimer")}</p>
    </div>
  );
}
