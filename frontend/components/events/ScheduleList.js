"use client";

import { useMemo, useState } from "react";
import { CalendarClock } from "lucide-react";
import EventCard from "@/components/events/EventCard";
import EmptyState from "@/components/ui/EmptyState";
import { localized, t } from "@/lib/i18n";
import { cn, formatDate } from "@/lib/utils";

export default function ScheduleList({ events, departments, days, locale, messages }) {
  const [day, setDay] = useState(days[0]);
  const [department, setDepartment] = useState("");

  const departmentMap = useMemo(
    () => new Map(departments.map((item) => [item.slug, item])),
    [departments],
  );

  const filtered = useMemo(() => {
    return events
      .filter((event) => event.status === "published")
      .filter((event) => (day ? event.date === day : true))
      .filter((event) => (department ? event.department === department : true))
      .sort((a, b) => `${a.startTime}`.localeCompare(`${b.startTime}`));
  }, [events, day, department]);

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t(messages, "openDay.day")}>
          {days.map((item) => {
            const active = item === day;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDay(item)}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "focus-on-gold bg-gold-500 text-brand-950"
                    : "bg-ivory text-muted hover:bg-surface-muted hover:text-brand-950",
                )}
              >
                {formatDate(item, locale, "EEEE d MMMM")}
              </button>
            );
          })}
        </div>
        <div>
          <label htmlFor="event-department" className="sr-only">
            {t(messages, "openDay.filterDepartment")}
          </label>
          <select
            id="event-department"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className="min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink transition-colors hover:border-gold-400 sm:w-64"
          >
            <option value="">{t(messages, "common.allDepartments")}</option>
            {departments.map((item) => (
              <option key={item.slug} value={item.slug}>
                {localized(item.name, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title={t(messages, "openDay.noEvents")}
            description={t(messages, "openDay.noEventsText")}
          />
        ) : (
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((event) => (
              <li key={event.id} className="dept-scope">
                <EventCard
                  event={event}
                  locale={locale}
                  messages={messages}
                  department={
                    event.department ? departmentMap.get(event.department) : null
                  }
                />
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
