import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import NewsCard from "@/components/news/NewsCard";
import EmptyState from "@/components/ui/EmptyState";
import { getNewsData } from "@/lib/data";
import { getMessages, localized, t } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "news.title"), description: t(messages, "news.subtitle") };
}

export default async function NewsPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const news = await getNewsData(locale);
  const published = news
    .filter((item) => item.status === "published")
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate));

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "news.eyebrow")}
        title={t(messages, "news.title")}
        subtitle={t(messages, "news.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.news") }]}
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {published.length === 0 ? (
          <EmptyState title={t(messages, "common.empty")} description={t(messages, "common.emptyText")} />
        ) : (
          <>
            <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <Link
                href={`/${locale}/news/${published[0].slug}`}
                className="grid gap-0 md:grid-cols-[1.1fr_1fr]"
              >
                <div className="relative aspect-[16/9] bg-slate-100 md:aspect-auto md:min-h-[280px]">
                  <Image
                    src={published[0].coverImage}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-8">
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                    {t(messages, "news.publishedOn")} {formatDate(published[0].publishDate, locale)}
                  </p>
                  <h2 className="mt-2 text-2xl font-extrabold leading-snug text-brand-950">
                    {localized(published[0].title, locale)}
                  </h2>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                    {localized(published[0].summary, locale)}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                    {t(messages, "common.readMore")}
                    <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                  </span>
                </div>
              </Link>
            </article>

            {published.length > 1 ? (
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {published.slice(1).map((item) => (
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
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
