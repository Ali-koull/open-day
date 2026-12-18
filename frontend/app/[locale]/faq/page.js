import { MessageCircleQuestion } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import FaqExplorer from "@/components/faq/FaqExplorer";
import Button from "@/components/ui/Button";
import { getFaqsData } from "@/lib/data";
import { getMessages, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "faq.title"), description: t(messages, "faq.subtitle") };
}

export default async function FaqPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const faqs = await getFaqsData(locale);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "faq.eyebrow")}
        title={t(messages, "faq.title")}
        subtitle={t(messages, "faq.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.faq") }]}
      />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <FaqExplorer faqs={faqs} locale={locale} messages={messages} />

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-gold-200 bg-gold-50 text-gold-700">
              <MessageCircleQuestion aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="font-serif text-base font-bold text-brand-950">
                {t(messages, "faq.stillQuestions")}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {t(messages, "faq.stillQuestionsText")}
              </p>
            </div>
          </div>
          <Button href={`/${locale}/contact`} className="shrink-0">
            {t(messages, "faq.askQuestion")}
          </Button>
        </div>
      </div>
    </>
  );
}
