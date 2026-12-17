import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { getMessages, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "privacy.title") };
}

export default async function PrivacyPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const sections = [
    { title: "privacy.dataTitle", text: "privacy.dataText" },
    { title: "privacy.statsTitle", text: "privacy.statsText" },
    { title: "privacy.cookiesTitle", text: "privacy.cookiesText" },
    { title: "privacy.rightsTitle", text: "privacy.rightsText" },
  ];

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "footer.privacy")}
        title={t(messages, "privacy.title")}
        subtitle={t(messages, "privacy.subtitle")}
        breadcrumbs={[{ label: t(messages, "privacy.title") }]}
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
            <ShieldCheck aria-hidden="true" className="size-6" />
          </span>
          <p className="mt-4 text-sm leading-relaxed text-slate-700">{t(messages, "privacy.intro")}</p>

          <div className="mt-6 space-y-5">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-sm font-extrabold text-brand-950">{t(messages, section.title)}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{t(messages, section.text)}</p>
              </section>
            ))}
          </div>

          <Link
            href={`/${locale}/contact`}
            className="mt-6 inline-block rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
          >
            {t(messages, "privacy.contactCta")}
          </Link>
        </div>
      </div>
    </>
  );
}
