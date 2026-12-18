"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import StatusBadge from "@/components/admin/StatusBadge";
import { useAdmin } from "@/components/admin/AdminProvider";
import { localized, t } from "@/lib/i18n";

export default function DepartmentsView({ locale, messages }) {
  const { ready, data, user, isAdmin } = useAdmin();
  if (!ready || !data || !user) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

  const departments = isAdmin
    ? data.departments
    : data.departments.filter((item) => item.slug === user.department);

  return (
    <>
      <AdminPageHeader title={t(messages, "admin.departments")} subtitle={t(messages, "admin.editDepartment")} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {departments.map((department) => {
          const programCount = data.programs.filter((program) => program.department === department.slug).length;
          return (
            <article
              key={department.id}
              className="rounded-2xl border border-line bg-surface p-5"
              style={{ borderTopColor: department.accentColor, borderTopWidth: 3 }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-brand-950">{localized(department.name, locale)}</h2>
                  <p className="text-[11px] text-muted/75" dir="ltr">{department.slug}</p>
                </div>
                <StatusBadge status={department.status} messages={messages} />
              </div>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                {localized(department.tagline, locale)}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-muted">
                  {programCount} {t(messages, "admin.programs").toLowerCase()}
                </span>
                <Link
                  href={`/${locale}/admin/departments/${department.id}`}
                  className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-gold-700 transition-colors hover:text-brand-950"
                >
                  <Pencil aria-hidden="true" className="size-3.5" />
                  {t(messages, "common.edit")}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
