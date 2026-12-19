"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  GraduationCap,
  Layers,
  Mail,
  Newspaper,
  Plus,
} from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import StatusBadge from "@/components/admin/StatusBadge";
import Badge from "@/components/ui/Badge";
import { useAdmin } from "@/components/admin/AdminProvider";
import { auditActionLabel, auditDetail, auditResourceLabel } from "@/lib/audit";
import { localized, t } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

export default function DashboardView({ locale, messages }) {
  const { ready, user, data, isAdmin } = useAdmin();

  if (!ready || !data || !user) {
    return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;
  }

  const scope = (items, key = "department") =>
    isAdmin
      ? items
      : items.filter((item) => {
          if (Array.isArray(item.departments)) return item.departments.includes(user.department);
          return item[key] === user.department || !item[key];
        });

  const programs = scope(data.programs);
  const events = scope(data.events);
  const news = data.news;
  const messages_ = isAdmin
    ? data.messages
    : data.messages.filter((item) => !item.department || item.department === user.department);

  const pending = [
    ...programs.filter((item) => item.status === "pending_review").map((item) => ({ ...item, collection: "programs" })),
    ...data.resources
      .filter((item) => item.status === "pending_review" && (isAdmin || item.department === user.department))
      .map((item) => ({ ...item, collection: "resources" })),
    ...news.filter((item) => item.status === "pending_review").map((item) => ({ ...item, collection: "news" })),
  ];

  const cards = [
    { label: t(messages, "admin.counts.departments"), value: isAdmin ? data.departments.length : 1, href: `/${locale}/admin/departments`, icon: Layers },
    { label: t(messages, "admin.counts.programs"), value: programs.length, href: `/${locale}/admin/programs`, icon: GraduationCap },
    { label: t(messages, "admin.counts.events"), value: events.length, href: `/${locale}/admin/events`, icon: CalendarDays },
    { label: t(messages, "admin.counts.news"), value: news.length, href: `/${locale}/admin/news`, icon: Newspaper },
    { label: t(messages, "admin.counts.pending"), value: pending.length, href: `/${locale}/admin/programs?status=pending_review`, icon: ArrowUpRight },
    { label: t(messages, "admin.counts.messages"), value: messages_.filter((item) => item.status === "new").length, href: `/${locale}/admin/messages`, icon: Mail },
  ];

  const quickActions = [
    { label: t(messages, "admin.newProgram"), href: `/${locale}/admin/programs/new`, icon: GraduationCap },
    { label: t(messages, "admin.newEvent"), href: `/${locale}/admin/events?new=1`, icon: CalendarDays },
    { label: t(messages, "admin.newResource"), href: `/${locale}/admin/resources?new=1`, icon: Plus },
  ];

  return (
    <>
      <AdminPageHeader
        title={`${t(messages, "admin.welcome")}, ${user.name.split(" ")[0]}`}
        subtitle={t(messages, "admin.welcomeText")}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <span className="grid size-11 place-items-center rounded-xl border border-gold-200 bg-gold-50 text-gold-700">
                <card.icon aria-hidden="true" className="size-4" />
              </span>
              <ArrowUpRight aria-hidden="true" className="size-4 text-muted/60 group-hover:text-gold-700" />
            </div>
            <p className="mt-4 text-2xl font-extrabold text-brand-950">{card.value}</p>
            <p className="text-xs font-medium text-muted">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.pendingReviews")}</h2>
            <Badge tone="warning">{pending.length}</Badge>
          </div>
          {pending.length === 0 ? (
            <p className="mt-4 rounded-xl bg-ivory p-4 text-sm text-muted">{t(messages, "admin.noPending")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-line/70">
              {pending.slice(0, 6).map((item) => (
                <li key={`${item.collection}-${item.id}`} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {localized(item.title, locale)}
                    </p>
                    <p className="text-[11px] text-muted/75">
                      {t(messages, `admin.${item.collection === "programs" ? "programs" : item.collection}`)} ·{" "}
                      {formatDate(item.updatedAt || item.publishDate, locale)}
                    </p>
                  </div>
                  <StatusBadge status={item.status} messages={messages} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.quickActions")}</h2>
          <div className="mt-3 space-y-2">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex min-h-11 items-center gap-2.5 rounded-xl border border-line px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-gold-400 hover:text-brand-950"
              >
                <action.icon aria-hidden="true" className="size-4" />
                {action.label}
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.recentActivity")}</h2>
        <ul className="mt-3 divide-y divide-line/70">
          {data.audit.slice(0, 6).map((entry) => {
            const detail = auditDetail(entry, messages, locale, data);
            return (
              <li key={entry.id} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate text-sm text-ink">
                    <span className="font-semibold">{entry.user || t(messages, "admin.audit.system")}</span> ·{" "}
                    {auditActionLabel(entry.action, messages)} ·{" "}
                    <span className="text-muted">
                      {auditResourceLabel(entry.resourceType || entry.resource, messages)}
                    </span>
                    {detail ? <span className="text-muted"> · {detail}</span> : null}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-muted/75">{formatDate(entry.date, locale)}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
