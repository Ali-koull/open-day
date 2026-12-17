"use client";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import DataTable from "@/components/admin/DataTable";
import { useAdmin } from "@/components/admin/AdminProvider";
import Badge from "@/components/ui/Badge";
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
  if (!ready || !data) return <div className="h-64 animate-pulse rounded-2xl bg-white" />;

  const rows = data.audit.slice().sort((a, b) => b.date.localeCompare(a.date));

  const columns = [
    {
      key: "date",
      label: t(messages, "admin.audit.date"),
      render: (row) => (
        <div className="text-xs text-slate-600">
          {formatDate(row.date, locale)}
          <span className="ms-1 text-slate-400" dir="ltr">{formatTime(row.date)}</span>
        </div>
      ),
    },
    {
      key: "user",
      label: t(messages, "admin.audit.user"),
      render: (row) => <span className="text-xs font-semibold text-slate-700">{row.user}</span>,
    },
    {
      key: "action",
      label: t(messages, "admin.audit.action"),
      render: (row) => <Badge tone={tones[row.action] || "neutral"}>{row.action}</Badge>,
    },
    {
      key: "resource",
      label: t(messages, "admin.audit.resource"),
      render: (row) => <span className="text-xs text-slate-600">{row.resource}</span>,
    },
  ];

  return (
    <>
      <AdminPageHeader title="Audit" subtitle={t(messages, "admin.recentActivity")} />
      <DataTable columns={columns} rows={rows} messages={messages} />
    </>
  );
}
