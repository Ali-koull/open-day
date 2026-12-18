import { ArrowRight } from "lucide-react";
import EventCard from "@/components/events/EventCard";
import NewsCard from "@/components/news/NewsCard";
import Button from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";
import { t } from "@/lib/i18n";

export default function NewsHighlights({
  events = [],
  news = [],
  departments = [],
  locale,
  messages,
}) {
  const departmentMap = new Map(departments.map((item) => [item.slug, item]));
  const featured = events
    .filter((event) => event.status === "published" && event.featured)
    .slice(0, 3);
  const latestNews = news
    .filter((item) => item.status === "published")
    .slice()
    .sort((a, b) => String(b.publishDate || "").localeCompare(String(a.publishDate || "")))
    .slice(0, 3);

  if (!featured.length && !latestNews.length) return null;

  return (
    <div className="space-y-16">
      {featured.length ? (
        <section aria-labelledby="highlights-title">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow={t(messages, "home.quickOpenDay")}
              title={t(messages, "home.highlightsTitle")}
              subtitle={t(messages, "home.highlightsSubtitle")}
              titleId="highlights-title"
            />
            <Button href={`/${locale}/open-day`} variant="secondary" size="sm">
              {t(messages, "common.viewAll")}
              <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
            </Button>
          </div>
          <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((event) => (
              <li key={event.id || event.slug} className="dept-scope h-full">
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
      ) : null}

      {latestNews.length ? (
        <section aria-labelledby="news-title">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow={t(messages, "nav.news")}
              title={t(messages, "home.newsTitle")}
              subtitle={t(messages, "home.newsSubtitle")}
              titleId="news-title"
            />
            <Button href={`/${locale}/news`} variant="secondary" size="sm">
              {t(messages, "common.viewAll")}
              <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
            </Button>
          </div>
          <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {latestNews.map((item) => (
              <li key={item.id || item.slug} className="h-full">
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
      ) : null}
    </div>
  );
}
