import { Suspense } from "react";
import PageHeader from "@/components/layout/PageHeader";
import CompareTable from "@/components/programs/CompareTable";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { getDepartmentsData, getProgramsData } from "@/lib/data";
import { getMessages, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "compare.title"), description: t(messages, "compare.subtitle") };
}

export default async function ComparePage({ params, searchParams }) {
  const { locale } = await params;
  const messages = getMessages(locale);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "compare.eyebrow")}
        title={t(messages, "compare.title")}
        subtitle={t(messages, "compare.subtitle")}
        breadcrumbs={[{ label: t(messages, "compare.title") }]}
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Suspense fallback={<ListSkeleton rows={3} />}>
          <CompareContent searchParams={searchParams} locale={locale} messages={messages} />
        </Suspense>
      </div>
    </>
  );
}

async function CompareContent({ searchParams, locale, messages }) {
  const resolved = await searchParams;
  const raw = resolved?.slugs;
  const slugs = (Array.isArray(raw) ? raw.join(",") : raw || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3);

  const [allPrograms, departments] = await Promise.all([getProgramsData(locale), getDepartmentsData(locale)]);
  const programs = slugs
    .map((slug) => allPrograms.find((program) => program.slug === slug))
    .filter(Boolean);

  return (
    <div className="space-y-4">
      <p className="text-xs font-medium text-slate-500">{t(messages, "compare.max")}</p>
      <CompareTable programs={programs} departments={departments} locale={locale} messages={messages} />
    </div>
  );
}
