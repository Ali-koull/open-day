import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, User } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import NewsCard from "@/components/news/NewsCard";
import { getNewsData, getNewsItemData } from "@/lib/data";
import { getMessages, localized, t } from "@/lib/i18n";
import { formatDate, sanitizeHtml } from "@/lib/utils";

export async function generateStaticParams() {
  const news = await getNewsData();
  return news.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const item = await getNewsItemData(slug, locale);
  if (!item) return {};
  return {
    title: localized(item.title, locale),
    description: localized(item.summary, locale),
    openGraph: { images: [item.coverImage] },
  };
}

export default async function NewsDetailPage({ params }) {
  const { locale, slug } = await params;
  const messages = getMessages(locale);
  const [item, allNews] = await Promise.all([getNewsItemData(slug, locale), getNewsData(locale)]);
  if (!item) notFound();

  const related = allNews
    .filter((entry) => entry.status === "published" && entry.slug !== item.slug)
    .slice(0, 3);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "news.eyebrow")}
        title={localized(item.title, locale)}
        breadcrumbs={[
          { label: t(messages, "nav.news"), href: `/${locale}/news` },
          { label: localized(item.title, locale) },
        ]}
      />
      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-3.5 text-gold-700" />
            {t(messages, "news.publishedOn")} {formatDate(item.publishDate, locale)}
          </span>
          {item.author ? (
            <span className="inline-flex items-center gap-1.5">
              <User aria-hidden="true" className="size-3.5 text-gold-700" />
              {localized(item.author, locale)}
            </span>
          ) : null}
        </div>

        <div className="relative mt-5 aspect-[16/8] overflow-hidden rounded-2xl border border-line bg-surface-muted shadow-[var(--shadow-card)]">
          <Image
            src={item.coverImage}
            alt=""
            fill
            unoptimized
            priority
            sizes="(max-width: 900px) 100vw, 900px"
            className="object-cover"
          />
        </div>

        <p className="mt-6 text-lg font-medium leading-relaxed text-ink">
          {localized(item.summary, locale)}
        </p>

        <div
          className="prose-portal mt-4 max-w-none"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(localized(item.body, locale)) }}
        />

        <div className="mt-8 border-t border-line pt-4">
          <Link
            href={`/${locale}/news`}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-gold-700 transition-colors hover:text-brand-950"
          >
            <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
            {t(messages, "news.backToNews")}
          </Link>
        </div>

        {related.length ? (
          <section className="mt-10">
            <h2 className="font-serif text-xl font-bold tracking-tight text-brand-950">
              {t(messages, "news.related")}
            </h2>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((entry) => (
                <li key={entry.id}>
                  <NewsCard
                    item={entry}
                    locale={locale}
                    href={`/${locale}/news/${entry.slug}`}
                    readMoreLabel={t(messages, "common.readMore")}
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </>
  );
}
