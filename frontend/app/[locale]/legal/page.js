import PageHeader from "@/components/layout/PageHeader";
import { getMessages, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "legal.title") };
}

export default async function LegalPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);

  const sections = [
    { title: t(messages, "legal.publisherTitle"), text: t(messages, "legal.publisherText") },
    { title: t(messages, "legal.hostingTitle"), text: t(messages, "legal.hostingText") },
    { title: t(messages, "legal.ipTitle"), text: t(messages, "legal.ipText") },
    { title: t(messages, "legal.contentTitle"), text: t(messages, "legal.contentText") },
  ];

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "footer.institution")}
        title={t(messages, "legal.title")}
        subtitle={t(messages, "legal.subtitle")}
        breadcrumbs={[{ label: t(messages, "legal.title") }]}
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-4">
          {sections.map((section) => (
            <section
              key={section.title}
              className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]"
            >
              <h2 className="font-serif text-lg font-bold text-brand-950">{section.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{section.text}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
