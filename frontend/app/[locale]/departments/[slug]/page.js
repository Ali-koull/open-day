import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  Download,
  FlaskConical,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import CompareBar from "@/components/programs/CompareBar";
import LastUpdatedBadge from "@/components/programs/LastUpdatedBadge";
import ProgramCard from "@/components/programs/ProgramCard";
import EventCard from "@/components/events/EventCard";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import {
  getCareersData,
  getDepartmentData,
  getDepartmentsData,
  getEventsData,
  getProgramsData,
  getResourcesData,
} from "@/lib/data";
import { getMessages, localized, t } from "@/lib/i18n";

export async function generateStaticParams() {
  const departments = await getDepartmentsData();
  return departments.map((department) => ({ slug: department.slug }));
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const department = await getDepartmentData(slug, locale);
  if (!department) return {};
  return {
    title: localized(department.name, locale),
    description: localized(department.description, locale),
  };
}

export default async function DepartmentDetailPage({ params }) {
  const { locale, slug } = await params;
  const messages = getMessages(locale);
  const [department, allPrograms, careers, events, resources] = await Promise.all([
    getDepartmentData(slug, locale),
    getProgramsData(locale),
    getCareersData(locale),
    getEventsData(locale),
    getResourcesData(locale),
  ]);

  if (!department) notFound();

  const programs = allPrograms.filter(
    (program) => program.department === slug && program.status === "published",
  );
  const departmentCareers = careers.filter((career) => career.departments.includes(slug));
  const departmentEvents = events.filter(
    (event) => event.department === slug && event.status === "published",
  );
  const departmentResources = resources.filter(
    (resource) => resource.department === slug && resource.status === "published",
  );

  const groups = [
    { level: "licence", label: t(messages, "programs.levelLicence"), items: programs.filter((p) => p.level === "licence") },
    { level: "master", label: t(messages, "programs.levelMaster"), items: programs.filter((p) => p.level === "master") },
    { level: "other", label: t(messages, "programs.levelOther"), items: programs.filter((p) => p.level === "other") },
  ].filter((group) => group.items.length > 0);

  const sourceUrl = department.pageUrl || department.sourceUrl || "";
  const hasManager = Boolean(department.manager);
  const hasDescription = Boolean(localized(department.description, locale));
  const hasDomains = department.domains.length > 0;
  const hasOrganization = Boolean(localized(department.organization, locale));
  const hasSkills = department.skills.length > 0;
  const hasActivities = department.activities.length > 0;
  const hasContacts = Boolean(
    department.contacts.email || department.contacts.phone || department.contacts.office,
  );

  const navItems = [
    { id: "presentation", label: t(messages, "departments.domainsTitle") },
    { id: "programs", label: t(messages, "departments.programsTitle") },
    ...(hasOrganization || hasSkills
      ? [{ id: "organization", label: t(messages, "departments.organizationTitle") }]
      : []),
    ...(departmentCareers.length
      ? [{ id: "careers", label: t(messages, "departments.careersTitle") }]
      : []),
    ...(department.labs.length ? [{ id: "labs", label: t(messages, "departments.labsTitle") }] : []),
    ...(departmentEvents.length ? [{ id: "events", label: t(messages, "departments.eventsTitle") }] : []),
    ...(hasContacts ? [{ id: "contacts", label: t(messages, "departments.contactsTitle") }] : []),
  ];

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "departments.eyebrow")}
        title={localized(department.name, locale)}
        subtitle={localized(department.tagline, locale)}
        breadcrumbs={[
          { label: t(messages, "nav.departments"), href: `/${locale}/departments` },
          { label: localized(department.name, locale) },
        ]}
        accentColor={department.accentColor}
      >
        <div className="flex flex-wrap items-center gap-2">
          {hasManager ? (
            <Badge tone="accent" style={{ "--accent": department.accentColor }}>
              {t(messages, "departments.manager")} : {department.manager}
            </Badge>
          ) : null}
          <Badge tone="neutral">{programs.length} {t(messages, "faculty.programs")}</Badge>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_280px]">
          <div className="dept-scope space-y-12" style={{ "--accent": department.accentColor }}>
            <section id="presentation" className="scroll-mt-24">
              <div className="relative aspect-[21/9] overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
                <Image
                  src={department.coverImage}
                  alt={localized(department.name, locale)}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 70vw"
                  className="object-cover"
                />
              </div>
              {hasDescription || hasDomains ? (
                <>
                  <h2 className="mt-6 text-xl font-extrabold text-brand-950">
                    {t(messages, "departments.domainsTitle")}
                  </h2>
                  {hasDescription ? (
                    <p className="mt-2 text-base leading-relaxed text-slate-600">
                      {localized(department.description, locale)}
                    </p>
                  ) : null}
                  {hasDomains ? (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {department.domains.map((domain) => (
                        <li key={localized(domain, locale)}>
                          <span
                            className="inline-flex rounded-full border px-3 py-1 text-xs font-semibold"
                            style={{
                              color: department.accentColor,
                              borderColor: `${department.accentColor}55`,
                              backgroundColor: `${department.accentColor}0f`,
                            }}
                          >
                            {localized(domain, locale)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              ) : null}
            </section>

            <section id="programs" className="scroll-mt-24">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 className="text-xl font-extrabold text-brand-950">
                  {t(messages, "departments.programsTitle")}
                </h2>
                <Link
                  href={`/${locale}/programs?department=${department.slug}`}
                  className="text-sm font-semibold text-brand-700 hover:text-brand-900"
                >
                  {t(messages, "common.viewAll")}
                </Link>
              </div>
              {groups.length === 0 ? (
                <EmptyState className="mt-4" title={t(messages, "common.empty")} description={t(messages, "common.emptyText")} />
              ) : (
                <div className="mt-4 space-y-6">
                  {groups.map((group) => (
                    <div key={group.level}>
                      <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                        {group.label}
                      </h3>
                      <ul className="grid gap-4 sm:grid-cols-2">
                        {group.items.map((program) => (
                          <li key={program.slug} className="h-full">
                            <ProgramCard
                              program={program}
                              department={department}
                              locale={locale}
                              messages={messages}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {hasOrganization || hasSkills ? (
              <section id="organization" className="scroll-mt-24 grid gap-4 sm:grid-cols-2">
                {hasOrganization ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="text-base font-bold text-brand-950">
                      {t(messages, "departments.organizationTitle")}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {localized(department.organization, locale)}
                    </p>
                  </div>
                ) : null}
                {hasSkills ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <h2 className="text-base font-bold text-brand-950">
                      {t(messages, "departments.skillsTitle")}
                    </h2>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                      {department.skills.map((skill) => (
                        <li key={localized(skill, locale)} className="flex items-start gap-2">
                          <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                          {localized(skill, locale)}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </section>
            ) : null}

            <LastUpdatedBadge date={department.updatedAt} locale={locale} messages={messages} sourceUrl={sourceUrl} />

            {departmentCareers.length ? (
              <section id="careers" className="scroll-mt-24">
                <h2 className="text-xl font-extrabold text-brand-950">
                  {t(messages, "departments.careersTitle")}
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {departmentCareers.map((career) => (
                    <li key={career.id} className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="flex items-center gap-2">
                        <Briefcase aria-hidden="true" className="size-4" style={{ color: department.accentColor }} />
                        <p className="text-sm font-bold text-brand-950">{localized(career.title, locale)}</p>
                      </div>
                      <p className="mt-1 text-xs font-semibold" style={{ color: department.accentColor }}>
                        {localized(career.sector, locale)}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {localized(career.description, locale)}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        {t(messages, "programs.furtherStudies")} : {localized(career.furtherStudies, locale)}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {department.labs.length ? (
              <section id="labs" className="scroll-mt-24">
                <h2 className="text-xl font-extrabold text-brand-950">
                  {t(messages, "departments.labsTitle")}
                </h2>
                <div className={hasActivities ? "mt-4 grid gap-4 sm:grid-cols-2" : "mt-4"}>
                  <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="flex items-center gap-2 text-sm font-bold text-brand-950">
                      <FlaskConical aria-hidden="true" className="size-4" style={{ color: department.accentColor }} />
                      {t(messages, "faculty.infrastructuresTitle")}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                      {department.labs.map((lab) => (
                        <li key={localized(lab, locale)}>• {localized(lab, locale)}</li>
                      ))}
                    </ul>
                  </div>
                  {hasActivities ? (
                    <div className="rounded-xl border border-slate-200 bg-white p-5">
                      <p className="flex items-center gap-2 text-sm font-bold text-brand-950">
                        <GraduationCap aria-hidden="true" className="size-4" style={{ color: department.accentColor }} />
                        {t(messages, "faculty.studentLifeTitle")}
                      </p>
                      <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                        {department.activities.map((activity) => (
                          <li key={localized(activity, locale)}>• {localized(activity, locale)}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}

            {departmentResources.length ? (
              <section>
                <h2 className="text-xl font-extrabold text-brand-950">
                  {t(messages, "departments.downloadsTitle")}
                </h2>
                <ul className="mt-4 space-y-2">
                  {departmentResources.map((resource) => (
                    <li key={resource.id}>
                      <a
                        href={resource.url}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm hover:border-brand-300"
                      >
                        <span className="font-semibold text-brand-950">{localized(resource.title, locale)}</span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                          <Download aria-hidden="true" className="size-3.5" />
                          {t(messages, "common.download")}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {departmentEvents.length ? (
              <section id="events" className="scroll-mt-24">
                <h2 className="text-xl font-extrabold text-brand-950">
                  {t(messages, "departments.eventsTitle")}
                </h2>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {departmentEvents.map((event) => (
                    <li key={event.id}>
                      <EventCard event={event} locale={locale} messages={messages} department={department} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section id="contacts" className="scroll-mt-24">
              <h2 className="text-xl font-extrabold text-brand-950">
                {t(messages, "departments.contactsTitle")}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                <li className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-sm">
                  <Mail aria-hidden="true" className="mt-0.5 size-4" style={{ color: department.accentColor }} />
                  <a href={`mailto:${department.contacts.email}`} className="break-all hover:underline" dir="ltr">
                    {department.contacts.email}
                  </a>
                </li>
                <li className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-sm">
                  <Phone aria-hidden="true" className="mt-0.5 size-4" style={{ color: department.accentColor }} />
                  <span dir="ltr">{department.contacts.phone}</span>
                </li>
                <li className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-sm">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4" style={{ color: department.accentColor }} />
                  {department.contacts.office}
                </li>
              </ul>
            </section>

            <CompareBar programs={allPrograms} locale={locale} messages={messages} />
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {t(messages, "common.menu")}
              </p>
              <nav aria-label={t(messages, "common.menu")} className="mt-3">
                <ul className="space-y-1">
                  {navItems.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-brand-800"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <Link
                href={`/${locale}/contact?department=${department.slug}`}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-800"
              >
                {t(messages, "common.contacts")}
                <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
