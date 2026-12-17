import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { getDepartmentsData } from "@/lib/data";
import { getMessages, localized, t } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: t(messages, "departments.title"), description: t(messages, "departments.subtitle") };
}

export default async function DepartmentsPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const departments = await getDepartmentsData(locale);

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "departments.eyebrow")}
        title={t(messages, "departments.title")}
        subtitle={t(messages, "departments.subtitle")}
        breadcrumbs={[{ label: t(messages, "nav.departments") }]}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((department) => (
            <li key={department.slug} className="dept-scope">
              <Link
                href={`/${locale}/departments/${department.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-lg"
                style={{ "--accent": department.accentColor }}
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={department.cardImage}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ backgroundColor: department.accentColor }}
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg font-extrabold text-brand-950">
                    {localized(department.name, locale)}
                  </h2>
                  <p className="mt-1 text-sm font-medium" style={{ color: department.accentColor }}>
                    {localized(department.tagline, locale)}
                  </p>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                    {localized(department.description, locale)}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>{localized(department.manager, locale)}</span>
                    <span className="inline-flex items-center gap-1" style={{ color: department.accentColor }}>
                      {t(messages, "common.discover")}
                      <ArrowRight aria-hidden="true" className="size-3.5 rtl:rotate-180" />
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
