import { Suspense } from "react";
import PageHeader from "@/components/layout/PageHeader";
import ProgramCatalogue from "@/components/programs/ProgramFilters";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { getDepartmentsData, getProgramsData } from "@/lib/data";
import { getMessages, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "programs.title"), description: t(messages, "programs.subtitle") };
}

export default async function ProgramsPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const [programs, departments] = await Promise.all([getProgramsData(locale), getDepartmentsData(locale)]);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "programs.eyebrow")}
        title={t(messages, "programs.title")}
        subtitle={t(messages, "programs.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.programs") }]}
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div>
              <div className="h-44 animate-pulse rounded-3xl bg-surface-muted" />
              <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <CardSkeleton key={index} />
                ))}
              </div>
            </div>
          }
        >
          <ProgramCatalogue
            programs={programs}
            departments={departments}
            locale={locale}
            messages={messages}
          />
        </Suspense>
      </div>
    </>
  );
}
