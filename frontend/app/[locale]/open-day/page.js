import Link from "next/link";
import { CalendarClock, Clock, MapPin } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import ScheduleList from "@/components/events/ScheduleList";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { getDepartmentsData, getEventsData, getStandsData } from "@/lib/data";
import { getMessages, localized, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "openDay.title"), description: t(messages, "openDay.subtitle") };
}

export default async function OpenDayPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const [events, departments, stands] = await Promise.all([
    getEventsData(locale),
    getDepartmentsData(locale),
    getStandsData(),
  ]);

  const publishedEvents = events.filter((event) => event.status === "published");
  const days = Array.from(new Set(publishedEvents.map((event) => event.date).filter(Boolean))).sort();
  const departmentMap = new Map(departments.map((item) => [item.slug, item]));
  const visibleStands = stands.filter((stand) => departmentMap.has(stand.department));

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "openDay.eyebrow")}
        title={t(messages, "openDay.title")}
        subtitle={t(messages, "openDay.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.openDay") }]}
      >
        <Badge tone="gold">{t(messages, "openDay.dateTbd")}</Badge>
      </PageHeader>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        <section id="schedule" aria-labelledby="schedule-title">
          <h2
            id="schedule-title"
            className="font-serif text-2xl font-bold tracking-tight text-brand-950"
          >
            {t(messages, "openDay.schedule")}
          </h2>
          <div className="mt-4">
            {publishedEvents.length === 0 || days.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title={t(messages, "openDay.dateTbd")}
                description={t(messages, "openDay.noSchedule")}
              />
            ) : (
              <ScheduleList
                events={publishedEvents}
                departments={departments}
                days={days}
                locale={locale}
                messages={messages}
              />
            )}
          </div>
        </section>

        <section id="stands" aria-labelledby="stands-title">
          <h2
            id="stands-title"
            className="font-serif text-2xl font-bold tracking-tight text-brand-950"
          >
            {t(messages, "openDay.standsTitle")}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {t(messages, "openDay.standsSubtitle")}
          </p>
          {visibleStands.length === 0 ? (
            <EmptyState
              className="mt-5"
              title={t(messages, "openDay.noStands")}
              description={t(messages, "openDay.noStandsText")}
            />
          ) : (
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleStands.map((stand) => {
                const department = departmentMap.get(stand.department);
                return (
                  <li
                    key={stand.id}
                    className="dept-scope rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
                    style={{ "--accent": department.accentColor }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/${locale}/departments/${department.slug}`}
                        className="font-serif text-base font-bold text-brand-950 transition-colors hover:text-[var(--accent)]"
                      >
                        {localized(department.name, locale)}
                      </Link>
                      <Badge tone="accent" style={{ "--accent": department.accentColor }}>
                        {String.fromCharCode(65 + department.order - 1)}
                      </Badge>
                    </div>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted">
                      <MapPin aria-hidden="true" className="size-3.5 text-gold-700" />
                      {localized(stand.location, locale)}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
                      <Clock aria-hidden="true" className="size-3.5 text-gold-700" />
                      <span dir="ltr">{stand.hours}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
