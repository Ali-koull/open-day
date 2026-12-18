import { Bus, Car, Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { getFacultyData } from "@/lib/data";
import { getMessages, localized, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "access.title"), description: t(messages, "access.subtitle") };
}

export default async function AccessPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const faculty = await getFacultyData(locale);

  const items = [
    { Icon: MapPin, title: t(messages, "access.addressTitle"), text: localized(faculty.contacts.address, locale) },
    { Icon: Bus, title: t(messages, "access.transportTitle"), text: localized(faculty.access.transport, locale) },
    { Icon: Car, title: t(messages, "access.parkingTitle"), text: localized(faculty.access.parking, locale) },
    { Icon: Clock, title: t(messages, "access.hoursTitle"), text: localized(faculty.access.hours, locale) },
  ].filter((item) => item.text);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "access.eyebrow")}
        title={t(messages, "access.title")}
        subtitle={t(messages, "access.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.access") }]}
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                <span className="grid size-9 place-items-center rounded-lg bg-brand-50 text-brand-700">
                  <item.Icon aria-hidden="true" className="size-5" />
                </span>
                <h2 className="mt-3 text-sm font-bold text-brand-950">{item.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.text}</p>
              </div>
            ))}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:col-span-2">
              <h2 className="text-sm font-bold text-brand-950">{t(messages, "access.contactsTitle")}</h2>
              <ul className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-3">
                {faculty.contacts.email ? (
                  <li>
                    <a
                      href={`mailto:${faculty.contacts.email}`}
                      className="inline-flex items-center gap-1.5 hover:text-brand-800"
                    >
                      <Mail aria-hidden="true" className="size-4" />
                      <span dir="ltr" className="break-all">{faculty.contacts.email}</span>
                    </a>
                  </li>
                ) : null}
                {faculty.contacts.phone ? (
                  <li>
                    <a
                      href={`tel:${faculty.contacts.phone}`}
                      className="inline-flex items-center gap-1.5 hover:text-brand-800"
                    >
                      <Phone aria-hidden="true" className="size-4" />
                      <span dir="ltr">{faculty.contacts.phone}</span>
                    </a>
                  </li>
                ) : null}
                {faculty.access.mapUrl ? (
                  <li>
                    <a
                      href={faculty.access.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-900"
                    >
                      <ExternalLink aria-hidden="true" className="size-4" />
                      {t(messages, "access.openMap")}
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          </div>

          <section aria-labelledby="map-title">
            <h2 id="map-title" className="text-lg font-extrabold text-brand-950">
              {t(messages, "access.mapTitle")}
            </h2>
            <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              <iframe
                title={t(messages, "access.mapTitle")}
                src={faculty.access.mapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[360px] w-full border-0 sm:h-[440px]"
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {t(messages, "access.mapFallback")}{" "}
              <a
                href={faculty.access.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-700 underline"
              >
                {t(messages, "access.openMap")}
              </a>
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
