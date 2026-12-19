"use client";

import { apiErrorMessage } from "@/lib/errors";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import DataTable from "@/components/admin/DataTable";
import { Field, inputClass } from "@/components/admin/Field";
import LocalizedField from "@/components/admin/LocalizedField";
import Modal from "@/components/admin/Modal";
import StatusActions from "@/components/admin/StatusActions";
import StatusBadge from "@/components/admin/StatusBadge";
import { useAdmin } from "@/components/admin/AdminProvider";
import Button from "@/components/ui/Button";
import { localized, t } from "@/lib/i18n";

const emptyLocalized = () => ({ fr: "", ar: "", en: "" });
const emptyResource = (department) => ({
  id: null,
  title: emptyLocalized(),
  type: "pdf",
  url: "",
  department: department || "",
  usageRights: emptyLocalized(),
  updatedAt: new Date().toISOString().slice(0, 10),
  status: "draft",
});

export default function ResourcesView({ locale, messages }) {
  const { ready, data, user, isAdmin, saveRecord, deleteRecord } = useAdmin();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(searchParams.get("new") === "1");
  const [draft, setDraft] = useState(() => emptyResource(user?.department));
  const [error, setError] = useState("");

  if (!ready || !data || !user) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

  const rows = isAdmin
    ? data.resources
    : data.resources.filter((item) => !item.department || item.department === user.department);

  const update = (field) => (next) => setDraft((current) => ({ ...current, [field]: next }));

  const startEdit = (resource) => {
    setDraft({ ...emptyResource(), ...resource });
    setError("");
    setOpen(true);
  };

  const save = async () => {
    if (draft.title.fr.trim().length < 3 || !draft.url.trim()) {
      setError(t(messages, "common.required"));
      return;
    }
    setError("");
    try {
      await saveRecord("resources", draft);
      toast.success(t(messages, "common.saved"));
      setOpen(false);
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const onDelete = async (resource) => {
    if (!window.confirm(t(messages, "admin.deleteConfirmText"))) return;
    try {
      await deleteRecord("resources", resource.id);
      toast.success(t(messages, "common.delete"));
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const departmentName = (slug) => {
    if (!slug) return "—";
    const found = data.departments.find((item) => item.slug === slug);
    return found ? localized(found.name, locale) : slug;
  };

  const typeLabel = (type) => {
    const keys = {
      pdf: "resources.typePdf",
      video: "resources.typeVideo",
      link: "resources.typeLink",
      gallery: "resources.typeGallery",
    };
    return keys[type] ? t(messages, keys[type]) : type;
  };

  const columns = [
    {
      key: "title",
      label: t(messages, "admin.table.title"),
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{localized(row.title, locale)}</p>
          <a
            href={row.url}
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
            className="inline-flex items-center gap-1 text-[11px] text-gold-700 hover:text-brand-950 hover:underline"
          >
            <ExternalLink aria-hidden="true" className="size-3" />
            {row.url}
          </a>
        </div>
      ),
    },
    {
      key: "type",
      label: t(messages, "admin.form.type"),
      render: (row) => <span className="text-xs uppercase text-muted">{typeLabel(row.type)}</span>,
    },
    {
      key: "department",
      label: t(messages, "admin.table.department"),
      render: (row) => <span className="text-xs text-muted">{departmentName(row.department)}</span>,
    },
    {
      key: "status",
      label: t(messages, "admin.table.status"),
      render: (row) => <StatusBadge status={row.status} messages={messages} />,
    },
    {
      key: "actions",
      label: t(messages, "admin.table.actions"),
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => startEdit(row)}
            aria-label={t(messages, "common.edit")}
            className="grid size-11 place-items-center rounded-lg border border-line text-muted hover:border-gold-400 hover:text-brand-950"
          >
            <Pencil aria-hidden="true" className="size-3.5" />
          </button>
          <StatusActions collection="resources" record={row} messages={messages} />
          {isAdmin ? (
            <button
              type="button"
              onClick={() => onDelete(row)}
              aria-label={t(messages, "common.delete")}
              className="grid size-11 place-items-center rounded-lg border border-line text-muted hover:border-red-300 hover:text-red-700"
            >
              <Trash2 aria-hidden="true" className="size-3.5" />
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        title={t(messages, "admin.resources")}
        subtitle={t(messages, "resources.subtitle")}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setDraft(emptyResource(user.department));
              setError("");
              setOpen(true);
            }}
          >
            <Plus aria-hidden="true" className="size-4" />
            {t(messages, "admin.newResource")}
          </Button>
        }
      />

      <DataTable columns={columns} rows={rows} messages={messages} />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        messages={messages}
        size="lg"
        title={draft.id ? t(messages, "common.edit") : t(messages, "admin.newResource")}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
              {t(messages, "common.cancel")}
            </Button>
            <Button size="sm" onClick={save}>
              {t(messages, "common.save")}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <LocalizedField id="resource-title" label={t(messages, "admin.form.title")} value={draft.title} onChange={update("title")} required error={error} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="resource-type" label={t(messages, "admin.form.type")}>
              <select id="resource-type" value={draft.type} onChange={(event) => update("type")(event.target.value)} className={inputClass()}>
                <option value="pdf">{t(messages, "resources.typePdf")}</option>
                <option value="video">{t(messages, "resources.typeVideo")}</option>
                <option value="link">{t(messages, "resources.typeLink")}</option>
                <option value="gallery">{t(messages, "resources.typeGallery")}</option>
              </select>
            </Field>
            <Field id="resource-department" label={t(messages, "admin.form.department")}>
              <select
                id="resource-department"
                value={draft.department}
                disabled={!isAdmin}
                onChange={(event) => update("department")(event.target.value)}
                className={inputClass()}
              >
                <option value="">—</option>
                {data.departments.map((department) => (
                  <option key={department.slug} value={department.slug}>
                    {localized(department.name, locale)}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field id="resource-url" label={t(messages, "admin.form.fileUrl")} required>
            <input id="resource-url" type="text" dir="ltr" value={draft.url} onChange={(event) => update("url")(event.target.value)} className={inputClass(error)} />
          </Field>
          <LocalizedField id="resource-rights" label={t(messages, "admin.form.usageRights")} value={draft.usageRights} onChange={update("usageRights")} multiline rows={2} />
        </div>
      </Modal>
    </>
  );
}
