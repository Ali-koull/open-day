import Link from "next/link";
import { Accessibility, Check } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { getMessages, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "accessibility.title") };
}

export default async function AccessibilityPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const measures = [
    "accessibility.measure1",
    "accessibility.measure2",
    "accessibility.measure3",
    "accessibility.measure4",
    "accessibility.measure5",
  ];

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "footer.accessibility")}
        title={t(messages, "accessibility.title")}
        subtitle={t(messages, "accessibility.subtitle")}
        breadcrumbs={[{ label: t(messages, "accessibility.title") }]}
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
            <Accessibility aria-hidden="true" className="size-6" />
          </span>
          <p className="mt-4 text-sm leading-relaxed text-slate-700">{t(messages, "accessibility.intro")}</p>

          <h2 className="mt-6 text-base font-extrabold text-brand-950">
            {t(messages, "accessibility.measuresTitle")}
          </h2>
          <ul className="mt-3 space-y-2">
            {measures.map((key) => (
              <li key={key} className="flex items-start gap-2 text-sm text-slate-600">
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                <span>{t(messages, key)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-2xl bg-slate-50 p-5">
            <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "accessibility.feedbackTitle")}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{t(messages, "accessibility.feedbackText")}</p>
            <Link
              href={`/${locale}/contact`}
              className="mt-3 inline-block rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
            >
              {t(messages, "accessibility.contactCta")}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
