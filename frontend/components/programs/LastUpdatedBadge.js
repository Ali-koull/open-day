import { CalendarCheck2, ExternalLink } from "lucide-react";
import { t } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

export default function LastUpdatedBadge({ date, locale, messages, sourceUrl }) {
  const hasDate = Boolean(date);
  const hasSource = Boolean(sourceUrl);
  if (!hasDate && !hasSource) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 rounded-xl border border-line bg-ivory px-4 py-1.5 text-xs text-muted">
      {hasDate ? (
        <span className="inline-flex min-h-11 items-center gap-1.5">
          <CalendarCheck2 aria-hidden="true" className="size-4 text-gold-700" />
          {t(messages, "common.lastUpdated")} : <strong className="font-semibold text-ink">{formatDate(date, locale)}</strong>
        </span>
      ) : null}
      {hasSource ? (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 font-bold text-gold-700 transition-colors hover:text-brand-950"
        >
          <ExternalLink aria-hidden="true" className="size-3.5" />
          {t(messages, "common.source")}
        </a>
      ) : null}
    </div>
  );
}
