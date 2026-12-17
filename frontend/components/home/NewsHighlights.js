import Link from "next/link";
import { ArrowRight } from "lucide-react";
import EventCard from "@/components/events/EventCard";
import NewsCard from "@/components/news/NewsCard";
import SectionHeading from "@/components/ui/SectionHeading";
import { t } from "@/lib/i18n";

export default function NewsHighlights({ events, news, departments, locale, messages }) {
  const departmentMap = new Map(departments.map((item) => [item.slug, item]));
  const featured = events
    .filter((event) => event.status === "published" && event.featured)
    .slice(0, 3);
  const latestNews = news.filter((item) => item.status === "published").slice(0, 3);

  return (
    <div className="space-y-14">
      <section aria-labelledby="highlights-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow={t(messages, "home.quickOpenDay")}
            title={t(messages, "home.highlightsTitle")}
            subtitle={t(messages, "home.highlightsSubtitle")}
          />
          <Link
            href={`/${locale}/open-day`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900"
          >
            {t(messages, "common.viewAll")}
            <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
          </Link>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((event) => (
            <li key={event.id} className="dept-scope h-full">
              <EventCard
                event={event}
                locale={locale}
                messages={messages}
                department={event.department ? departmentMap.get(event.department) : null}
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="news-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow={t(messages, "nav.news")}
            title={t(messages, "home.newsTitle")}
            subtitle={t(messages, "home.newsSubtitle")}
          />
          <Link
            href={`/${locale}/news`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900"
          >
            {t(messages, "common.viewAll")}
            <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
          </Link>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {latestNews.map((item) => (
            <li key={item.id} className="h-full">
              <NewsCard
                item={item}
                locale={locale}
                href={`/${locale}/news/${item.slug}`}
                readMoreLabel={t(messages, "common.readMore")}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
