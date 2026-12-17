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
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-3.5" />
            {t(messages, "news.publishedOn")} {formatDate(item.publishDate, locale)}
          </span>
          {item.author ? (
            <span className="inline-flex items-center gap-1.5">
              <User aria-hidden="true" className="size-3.5" />
              {item.author}
            </span>
          ) : null}
        </div>

        <div className="relative mt-5 aspect-[16/8] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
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

        <p className="mt-6 text-lg font-medium leading-relaxed text-slate-700">
          {localized(item.summary, locale)}
        </p>

        <div
          className="prose-portal mt-4 max-w-none"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(localized(item.body, locale)) }}
        />

        <div className="mt-8 border-t border-slate-200 pt-6">
          <Link
            href={`/${locale}/news`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900"
          >
            <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
            {t(messages, "news.backToNews")}
          </Link>
        </div>

        {related.length ? (
          <section className="mt-10">
            <h2 className="text-lg font-extrabold text-brand-950">{t(messages, "news.related")}</h2>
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
