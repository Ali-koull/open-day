"use client";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import DataTable from "@/components/admin/DataTable";
import { useAdmin } from "@/components/admin/AdminProvider";
import Badge from "@/components/ui/Badge";
import { auditActionLabel, auditDetail, auditResourceLabel } from "@/lib/audit";
import { t } from "@/lib/i18n";
import { formatDate, formatTime } from "@/lib/utils";

const tones = {
  publish: "success",
  create: "brand",
  update: "neutral",
  delete: "danger",
  archive: "danger",
  submit: "warning",
  pending_review: "warning",
  read: "neutral",
  answered: "success",
};

export default function AuditView({ locale, messages }) {
  const { ready, data } = useAdmin();
  if (!ready || !data) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

  const rows = data.audit.slice().sort((a, b) => b.date.localeCompare(a.date));

  const columns = [
    {
      key: "date",
      label: t(messages, "admin.audit.date"),
      render: (row) => (
        <div className="text-xs text-muted">
          {formatDate(row.date, locale)}
          <span className="ms-1 text-muted/75" dir="ltr">{formatTime(row.date)}</span>
        </div>
      ),
    },
    {
      key: "user",
      label: t(messages, "admin.audit.user"),
      render: (row) => (
        <span className="text-xs font-semibold text-ink">
          {row.user || t(messages, "admin.audit.system")}
        </span>
      ),
    },
    {
      key: "action",
      label: t(messages, "admin.audit.action"),
      render: (row) => (
        <Badge tone={tones[row.action] || "neutral"}>{auditActionLabel(row.action, messages)}</Badge>
      ),
    },
    {
      key: "resource",
      label: t(messages, "admin.audit.resource"),
      render: (row) => {
        const detail = auditDetail(row, messages, locale, data);
        return (
          <div className="text-xs text-muted">
            <p className="font-semibold text-ink">
              {auditResourceLabel(row.resourceType || row.resource, messages)}
            </p>
            {detail ? <p className="mt-0.5 text-[11px] text-muted/75">{detail}</p> : null}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <AdminPageHeader title={t(messages, "admin.audit.title")} subtitle={t(messages, "admin.recentActivity")} />
      <DataTable columns={columns} rows={rows} messages={messages} emptyTitle={t(messages, "admin.audit.empty")} />
    </>
  );
}
