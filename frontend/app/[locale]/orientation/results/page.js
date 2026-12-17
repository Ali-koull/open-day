import PageHeader from "@/components/layout/PageHeader";
import ResultsList from "@/components/orientation/ResultsList";
import { getMessages, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "orientation.resultsPageTitle") };
}

export default async function OrientationResultsPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "orientation.eyebrow")}
        title={t(messages, "orientation.resultsPageTitle")}
        subtitle={t(messages, "orientation.resultsSubtitle")}
        breadcrumbs={[
          { label: t(messages, "nav.orientation"), href: `/${locale}/orientation` },
          { label: t(messages, "orientation.resultsPageTitle") },
        ]}
      />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <ResultsList locale={locale} messages={messages} />
      </div>
    </>
  );
}
