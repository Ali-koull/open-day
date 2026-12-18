import { Suspense } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import ContactForm from "@/components/contact/ContactForm";
import { Skeleton } from "@/components/ui/Skeleton";
import { getDepartmentsData, getFacultyData } from "@/lib/data";
import { getMessages, localized, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "contact.title"), description: t(messages, "contact.subtitle") };
}

export default async function ContactPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const [departments, faculty] = await Promise.all([getDepartmentsData(locale), getFacultyData(locale)]);

  const details = [
    { Icon: MapPin, label: t(messages, "access.addressTitle"), value: localized(faculty.contacts.address, locale) },
    { Icon: Phone, label: t(messages, "contact.phoneLabel"), value: faculty.contacts.phone, ltr: true },
    { Icon: Mail, label: t(messages, "contact.emailLabel"), value: faculty.contacts.email, ltr: true },
    { Icon: Clock, label: t(messages, "access.hoursTitle"), value: localized(faculty.access.hours, locale) },
  ].filter((item) => item.value);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "contact.eyebrow")}
        title={t(messages, "contact.title")}
        subtitle={t(messages, "contact.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.contact") }]}
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.25fr]">
          <aside className="space-y-4">
            <div className="on-dark rounded-3xl border border-brand-800 bg-brand-950 p-6 text-brand-50 shadow-[var(--shadow-elevated)]">
              <h2 className="font-serif text-xl font-bold tracking-tight text-white">
                {t(messages, "contact.directTitle")}
              </h2>
              <ul className="mt-4 space-y-3">
                {details.map((item) => (
                  <li key={item.label} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-gold-300">
                      <item.Icon aria-hidden="true" className="size-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-gold-300 rtl:tracking-normal rtl:normal-case">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-sm leading-relaxed text-brand-50" dir={item.ltr ? "ltr" : undefined}>
                        {item.value}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
              <h2 className="font-serif text-base font-bold text-brand-950">
                {t(messages, "contact.responseTitle")}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {t(messages, "contact.responseText")}
              </p>
            </div>
          </aside>

          <div>
            <Suspense fallback={<Skeleton className="h-[520px] w-full rounded-3xl" />}>
              <ContactForm departments={departments} locale={locale} messages={messages} />
            </Suspense>
          </div>
        </div>
      </div>
    </>
  );
}
