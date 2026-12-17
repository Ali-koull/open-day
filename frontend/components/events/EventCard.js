import { Clock, MapPin } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { getLocaleMeta, localized, t } from "@/lib/i18n";
import { formatShortDate, formatTime } from "@/lib/utils";

const typeTone = {
  conference: "brand",
  presentation: "neutral",
  visit: "success",
  demonstration: "warning",
  stand: "accent",
};

export default function EventCard({ event, locale, messages, department }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)] transition-transform hover:-translate-y-0.5">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-[var(--accent)]"
        style={{ "--accent": department?.accentColor || "#2551eb" }}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={typeTone[event.type] || "brand"}>
          {t(messages, `openDay.eventTypes.${event.type}`)}
        </Badge>
        {event.featured ? (
          <Badge tone="warning">{t(messages, "openDay.featured")}</Badge>
        ) : null}
        {department ? (
          <span className="text-xs font-semibold" style={{ color: department.accentColor }}>
            {localized(department.name, locale)}
          </span>
        ) : null}
      </div>
      <h3 className="mt-3 text-base font-bold leading-snug text-brand-950">{localized(event.title, locale)}</h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
        {localized(event.description, locale)}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Clock aria-hidden="true" className="size-3.5" />
          <span dir="ltr">
            {formatTime(event.startTime)} – {formatTime(event.endTime)}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin aria-hidden="true" className="size-3.5" />
          {localized(event.location, locale)}
        </span>
      </div>
      <p className="mt-2 text-xs text-slate-400">
        {formatShortDate(event.date, locale, getLocaleMeta(locale).htmlLang)}
      </p>
    </article>
  );
}
