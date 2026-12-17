import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import FaqExplorer from "@/components/faq/FaqExplorer";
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

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-100 bg-brand-50 p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-700">
              <MessageCircleQuestion aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-brand-950">{t(messages, "faq.stillQuestions")}</p>
              <p className="mt-1 text-sm text-slate-600">{t(messages, "faq.stillQuestionsText")}</p>
            </div>
          </div>
          <Link
            href={`/${locale}/contact`}
            className="shrink-0 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
          >
            {t(messages, "faq.askQuestion")}
          </Link>
        </div>
      </div>
    </>
  );
}
