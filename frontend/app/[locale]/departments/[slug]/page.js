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
import Button from "@/components/ui/Button";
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
  const messages = getMessages(locale);
  return {
    title: localized(department.name, locale),
    description:
      localized(department.description, locale) ||
      localized(department.tagline, locale) ||
      t(messages, "departments.subtitle"),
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
  const departmentCareers = careers.filter(
    (career) => career.departments.includes(slug) && career.status === "published",
  );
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
  const tagline = localized(department.tagline, locale);
  const description = localized(department.description, locale);
  const hasManager = Boolean(department.manager);
  const hasDomains = department.domains.length > 0;
  const organization = localized(department.organization, locale);
  const hasSkills = department.skills.length > 0;
  const hasActivities = department.activities.length > 0;
  const contacts = department.contacts || {};
  const hasContacts = Boolean(contacts.email || contacts.phone || contacts.office);

  const navItems = [
    { id: "presentation", label: t(messages, "departments.eyebrow") },
    { id: "programs", label: t(messages, "departments.programsTitle") },
    ...(organization || hasSkills
      ? [{ id: "organization", label: t(messages, "departments.organizationTitle") }]
      : []),
    ...(department.labs.length || hasActivities
      ? [{ id: "labs", label: t(messages, "departments.labsTitle") }]
      : []),
    ...(departmentCareers.length
      ? [{ id: "careers", label: t(messages, "departments.careersTitle") }]
      : []),
    ...(departmentResources.length
      ? [{ id: "resources", label: t(messages, "departments.downloadsTitle") }]
      : []),
    ...(departmentEvents.length
      ? [{ id: "events", label: t(messages, "departments.eventsTitle") }]
      : []),
    ...(hasContacts ? [{ id: "contacts", label: t(messages, "departments.contactsTitle") }] : []),
  ];

  return (
    <>
      <PageHeader
        locale={locale}
        messages={messages}
        eyebrow={t(messages, "departments.eyebrow")}
        title={localized(department.name, locale)}
        subtitle={tagline || description || undefined}
        breadcrumbs={[
          { label: t(messages, "nav.departments"), href: `/${locale}/departments` },
          { label: localized(department.name, locale) },
        ]}
        accentColor={department.accentColor}
      >
        <div className="flex flex-wrap items-center gap-2">
          {department.order ? (
            <Badge tone="gold">
              {String(department.order).padStart(2, "0")}
            </Badge>
          ) : null}
          {hasManager ? (
            <Badge tone="accent" style={{ "--accent": department.accentColor }}>
              {t(messages, "departments.manager")} : {department.manager}
            </Badge>
          ) : null}
          <Badge tone="neutral">
            {t(messages, "common.resultsCount", { count: programs.length })}
          </Badge>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div
            className="dept-scope min-w-0 space-y-14"
            style={{ "--accent": department.accentColor }}
          >
            <section id="presentation" className="scroll-mt-28">
              <div className="relative aspect-[21/9] overflow-hidden rounded-3xl border border-line bg-surface-muted shadow-[var(--shadow-card)]">
                <Image
                  src={department.coverImage}
                  alt={localized(department.name, locale)}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 70vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-brand-950/60 to-transparent"
                />
              </div>
              {description || hasDomains ? (
                <div className="mt-7">
                  <p className="eyebrow">{t(messages, "departments.domainsTitle")}</p>
                  <h2 className="mt-2 font-serif text-2xl font-bold tracking-tight text-brand-950">
                    {t(messages, "home.facultyPresentationTitle")}
                  </h2>
                  {description ? (
                    <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">
                      {description}
                    </p>
                  ) : null}
                  {hasDomains ? (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {department.domains.map((domain) => (
                        <li key={localized(domain, locale)}>
                          <span className="inline-flex rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-ink">
                            {localized(domain, locale)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}
              {sourceUrl ? (
                <div className="mt-5">
                  <LastUpdatedBadge
                    date={department.updatedAt}
                    locale={locale}
                    messages={messages}
                    sourceUrl={sourceUrl}
                  />
                </div>
              ) : null}
            </section>

            <section id="programs" className="scroll-mt-28">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">{t(messages, "programs.eyebrow")}</p>
                  <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-brand-950">
                    {t(messages, "departments.programsTitle")}
                  </h2>
                </div>
                <Link
                  href={`/${locale}/programs?department=${department.slug}`}
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-gold-700 transition-colors hover:text-brand-950"
                >
                  {t(messages, "common.viewAll")}
                  <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </Link>
              </div>
              {groups.length === 0 ? (
                <EmptyState
                  className="mt-5"
                  title={t(messages, "common.empty")}
                  description={t(messages, "common.emptyText")}
                />
              ) : (
                <div className="mt-5 space-y-8">
                  {groups.map((group) => (
                    <div key={group.level}>
                      <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-gold-700 rtl:tracking-normal rtl:normal-case">
                        {group.label}
                        <span className="ms-2 font-sans text-[11px] font-semibold normal-case text-muted">
                          ({group.items.length})
                        </span>
                      </h3>
                      <ul className="mt-3 grid gap-4 sm:grid-cols-2">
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

            {organization || hasSkills ? (
              <section id="organization" className="scroll-mt-28 grid gap-4 sm:grid-cols-2">
                {organization ? (
                  <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
                    <h2 className="font-serif text-lg font-bold text-brand-950">
                      {t(messages, "departments.organizationTitle")}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{organization}</p>
                  </div>
                ) : null}
                {hasSkills ? (
                  <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
                    <h2 className="font-serif text-lg font-bold text-brand-950">
                      {t(messages, "departments.skillsTitle")}
                    </h2>
                    <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted">
                      {department.skills.map((skill) => (
                        <li key={localized(skill, locale)} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                          />
                          {localized(skill, locale)}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </section>
            ) : null}

            {departmentCareers.length ? (
              <section id="careers" className="scroll-mt-28">
                <p className="eyebrow">{t(messages, "careers.title")}</p>
                <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-brand-950">
                  {t(messages, "departments.careersTitle")}
                </h2>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                  {departmentCareers.map((career) => (
                    <li
                      key={career.id}
                      className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
                    >
                      <div className="flex items-center gap-2">
                        <Briefcase aria-hidden="true" className="size-4 text-[var(--accent)]" />
                        <p className="text-sm font-bold text-brand-950">
                          {localized(career.title, locale)}
                        </p>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-gold-700">
                        {localized(career.sector, locale)}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {localized(career.description, locale)}
                      </p>
                      {localized(career.furtherStudies, locale) ? (
                        <p className="mt-2 text-xs text-muted">
                          {t(messages, "programs.furtherStudies")} :{" "}
                          {localized(career.furtherStudies, locale)}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {department.labs.length || hasActivities ? (
              <section id="labs" className="scroll-mt-28">
                <p className="eyebrow">{t(messages, "faculty.eyebrow")}</p>
                <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-brand-950">
                  {t(messages, "departments.labsTitle")}
                </h2>
                <div
                  className={
                    hasActivities
                      ? "mt-5 grid gap-4 sm:grid-cols-2"
                      : "mt-5"
                  }
                >
                  {department.labs.length ? (
                    <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
                      <p className="flex items-center gap-2 font-serif text-base font-bold text-brand-950">
                        <FlaskConical aria-hidden="true" className="size-4 text-[var(--accent)]" />
                        {t(messages, "faculty.infrastructuresTitle")}
                      </p>
                      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                        {department.labs.map((lab) => (
                          <li key={localized(lab, locale)} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                            />
                            <span>{localized(lab, locale)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {hasActivities ? (
                    <div className="rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow-card)]">
                      <p className="flex items-center gap-2 font-serif text-base font-bold text-brand-950">
                        <GraduationCap aria-hidden="true" className="size-4 text-[var(--accent)]" />
                        {t(messages, "faculty.studentLifeTitle")}
                      </p>
                      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                        {department.activities.map((activity) => (
                          <li key={localized(activity, locale)} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                            />
                            <span>{localized(activity, locale)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}

            {departmentResources.length ? (
              <section id="resources" className="scroll-mt-28">
                <p className="eyebrow">{t(messages, "resources.eyebrow")}</p>
                <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-brand-950">
                  {t(messages, "departments.downloadsTitle")}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {departmentResources.map((resource) => (
                    <li key={resource.id}>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 text-sm transition-colors hover:border-gold-400"
                      >
                        <span className="font-semibold text-brand-950">
                          {localized(resource.title, locale)}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-gold-700">
                          <Download aria-hidden="true" className="size-3.5" />
                          {t(messages, "resources.openResource")}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {departmentEvents.length ? (
              <section id="events" className="scroll-mt-28">
                <p className="eyebrow">{t(messages, "openDay.eyebrow")}</p>
                <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-brand-950">
                  {t(messages, "departments.eventsTitle")}
                </h2>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                  {departmentEvents.map((event) => (
                    <li key={event.id}>
                      <EventCard
                        event={event}
                        locale={locale}
                        messages={messages}
                        department={department}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {hasContacts ? (
              <section id="contacts" className="scroll-mt-28">
                <p className="eyebrow">{t(messages, "contact.eyebrow")}</p>
                <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-brand-950">
                  {t(messages, "departments.contactsTitle")}
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                  {contacts.email ? (
                    <li className="flex items-start gap-2.5 rounded-xl border border-line bg-surface p-4 text-sm">
                      <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
                      <a href={`mailto:${contacts.email}`} className="break-all hover:underline" dir="ltr">
                        {contacts.email}
                      </a>
                    </li>
                  ) : null}
                  {contacts.phone ? (
                    <li className="flex items-start gap-2.5 rounded-xl border border-line bg-surface p-4 text-sm">
                      <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
                      <a href={`tel:${contacts.phone}`} dir="ltr" className="hover:underline">
                        {contacts.phone}
                      </a>
                    </li>
                  ) : null}
                  {contacts.office ? (
                    <li className="flex items-start gap-2.5 rounded-xl border border-line bg-surface p-4 text-sm">
                      <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" />
                      <span>{contacts.office}</span>
                    </li>
                  ) : null}
                </ul>
              </section>
            ) : null}

            <CompareBar programs={allPrograms} locale={locale} messages={messages} />
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl border border-line bg-surface p-4 shadow-[var(--shadow-card)]">
              <p className="px-2 text-[11px] font-bold uppercase tracking-[0.14em] text-gold-700 rtl:tracking-normal rtl:normal-case">
                {t(messages, "common.menu")}
              </p>
              <nav aria-label={t(messages, "common.menu")} className="mt-2">
                <ul className="space-y-0.5">
                  {navItems.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-muted transition-colors hover:bg-ivory hover:text-brand-950"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mt-3 border-t border-line pt-4">
                <Button
                  href={`/${locale}/contact?department=${department.slug}`}
                  variant="primary"
                  className="w-full"
                >
                  {t(messages, "common.contacts")}
                  <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
