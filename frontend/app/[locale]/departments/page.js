import PageHeader from "@/components/layout/PageHeader";
import DepartmentCard from "@/components/home/DepartmentCard";
import EmptyState from "@/components/ui/EmptyState";
import { getDepartmentsData } from "@/lib/data";
import { getMessages, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "departments.title"), description: t(messages, "departments.subtitle") };
}

export default async function DepartmentsPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const departments = await getDepartmentsData(locale);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "departments.eyebrow")}
        title={t(messages, "departments.title")}
        subtitle={t(messages, "departments.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.departments") }]}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {departments.length === 0 ? (
          <EmptyState title={t(messages, "common.empty")} description={t(messages, "common.emptyText")} />
        ) : (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {departments.map((department) => (
              <li key={department.slug} className="h-full">
                <DepartmentCard
                  department={department}
                  locale={locale}
                  messages={messages}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
