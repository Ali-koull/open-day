import PageHeader from "@/components/layout/PageHeader";
import OrientationWizard from "@/components/orientation/OrientationWizard";
import Disclaimer from "@/components/orientation/Disclaimer";
import { getDepartmentsData, getProgramsData, getQuestionnaireData } from "@/lib/data";
import { getMessages, localized, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "orientation.title"), description: t(messages, "orientation.subtitle") };
}

export default async function OrientationPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const [questionnaire, departments, programs] = await Promise.all([
    getQuestionnaireData(locale),
    getDepartmentsData(locale),
    getProgramsData(locale),
  ]);
  const intro = localized(questionnaire.intro, locale);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "orientation.eyebrow")}
        title={t(messages, "orientation.title")}
        subtitle={t(messages, "orientation.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.orientation") }]}
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Disclaimer messages={messages} className="mb-6" />
        {intro ? (
          <p className="mb-4 text-sm leading-relaxed text-muted sm:text-base">{intro}</p>
        ) : null}
        <OrientationWizard
          questionnaire={questionnaire}
          departments={departments}
          programs={programs}
          locale={locale}
          messages={messages}
        />
      </div>
    </>
  );
}
