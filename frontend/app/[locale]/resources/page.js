import PageHeader from "@/components/layout/PageHeader";
import ResourceExplorer from "@/components/resources/ResourceExplorer";
import { getDepartmentsData, getResourcesData } from "@/lib/data";
import { getMessages, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "resources.title"), description: t(messages, "resources.subtitle") };
}

export default async function ResourcesPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const [resources, departments] = await Promise.all([getResourcesData(locale), getDepartmentsData(locale)]);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "resources.eyebrow")}
        title={t(messages, "resources.title")}
        subtitle={t(messages, "resources.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.resources") }]}
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <ResourceExplorer
          resources={resources}
          departments={departments}
          locale={locale}
          messages={messages}
        />
      </div>
    </>
  );
}
