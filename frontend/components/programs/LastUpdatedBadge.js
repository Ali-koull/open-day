import { CalendarCheck2, ExternalLink } from "lucide-react";
import { t } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

export default function LastUpdatedBadge({ date, locale, messages, sourceUrl }) {
  const hasDate = Boolean(date);
  const hasSource = Boolean(sourceUrl);
  if (!hasDate && !hasSource) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
      {hasDate ? (
        <span className="inline-flex items-center gap-1.5">
          <CalendarCheck2 aria-hidden="true" className="size-4 text-brand-500" />
          {t(messages, "common.lastUpdated")} : <strong>{formatDate(date, locale)}</strong>
        </span>
      ) : null}
      {hasSource ? (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-900"
        >
          <ExternalLink aria-hidden="true" className="size-3.5" />
          {t(messages, "common.source")}
        </a>
      ) : null}
    </div>
  );
}
