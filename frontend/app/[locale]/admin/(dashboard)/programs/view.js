"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import DataTable from "@/components/admin/DataTable";
import StatusActions from "@/components/admin/StatusActions";
import StatusBadge from "@/components/admin/StatusBadge";
import { useAdmin } from "@/components/admin/AdminProvider";
import { localized, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const statuses = ["all", "draft", "pending_review", "published", "archived"];

export default function ProgramsView({ locale, messages }) {
  const { ready, user, data, isAdmin } = useAdmin();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState(searchParams.get("status") || "all");
  const [department, setDepartment] = useState(
    user && user.role === "manager" ? user.department : "",
  );

  const rows = useMemo(() => {
    if (!data) return [];
    return data.programs
      .filter((program) => (status === "all" ? true : program.status === status))
      .filter((program) => (department ? program.department === department : true))
      .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  }, [data, status, department]);

  if (!ready || !data || !user) {
    return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;
  }

  const departmentName = (slug) => {
    const found = data.departments.find((item) => item.slug === slug);
    return found ? localized(found.name, locale) : slug;
  };

  const levelLabel = (level) =>
    t(messages, `programs.level${level === "licence" ? "Licence" : level === "master" ? "Master" : "Other"}`);

  const canEdit = (program) => isAdmin || program.department === user.department;

  const columns = [
    {
      key: "title",
      label: t(messages, "admin.table.title"),
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{localized(row.title, locale)}</p>
          <p className="text-[11px] text-muted/75" dir="ltr">{row.slug}</p>
        </div>
      ),
    },
    {
      key: "department",
      label: t(messages, "admin.table.department"),
      render: (row) => <span className="text-xs text-muted">{departmentName(row.department)}</span>,
    },
    {
      key: "level",
      label: t(messages, "admin.table.level"),
      render: (row) => <span className="text-xs text-muted">{levelLabel(row.level)}</span>,
    },
    {
      key: "status",
      label: t(messages, "admin.table.status"),
      render: (row) => <StatusBadge status={row.status} messages={messages} />,
    },
    {
      key: "updated",
      label: t(messages, "admin.table.updated"),
      render: (row) => <span className="text-xs text-muted" dir="ltr">{row.updatedAt || "—"}</span>,
    },
    {
      key: "actions",
      label: t(messages, "admin.table.actions"),
      render: (row) =>
        canEdit(row) ? (
          <div className="flex items-center gap-1">
            <Link
              href={`/${locale}/admin/programs/${row.id}`}
              title={t(messages, "common.edit")}
              aria-label={t(messages, "common.edit")}
              className="grid size-11 place-items-center rounded-lg border border-line text-muted hover:border-gold-400 hover:text-brand-950"
            >
              <Pencil aria-hidden="true" className="size-3.5" />
            </Link>
            <StatusActions collection="programs" record={row} messages={messages} />
          </div>
        ) : (
          <span className="text-[11px] text-muted/75">{t(messages, "admin.noPermission")}</span>
        ),
    },
  ];

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2">
      {isAdmin ? (
        <select
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
          aria-label={t(messages, "common.department")}
          className="min-h-11 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink"
        >
          <option value="">{t(messages, "common.allDepartments")}</option>
          {data.departments.map((item) => (
            <option key={item.slug} value={item.slug}>
              {localized(item.name, locale)}
            </option>
          ))}
        </select>
      ) : null}
      <Link
        href={`/${locale}/admin/programs/new`}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-gold-500 px-3 py-1.5 text-xs font-semibold text-brand-950 transition-colors hover:bg-gold-400"
      >
        <Plus aria-hidden="true" className="size-3.5" />
        {t(messages, "admin.newProgram")}
      </Link>
    </div>
  );

  return (
    <>
      <AdminPageHeader
        title={t(messages, "admin.programs")}
        subtitle={`${rows.length} ${t(messages, "common.resultsCount").replace("{count}", "").trim()}`}
      />

      <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label={t(messages, "common.filters")}>
        {statuses.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setStatus(item)}
            aria-pressed={status === item}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-3 py-1 text-xs font-semibold",
              status === item
                ? "focus-on-gold border-gold-500 bg-gold-500 text-brand-950"
                : "border-line bg-surface text-muted hover:border-gold-400",
            )}
          >
            {item === "all" ? t(messages, "common.all") : t(messages, `common.${item === "pending_review" ? "pendingReview" : item}`)}
          </button>
        ))}
      </div>

      <DataTable columns={columns} rows={rows} messages={messages} toolbar={toolbar} />
    </>
  );
}
