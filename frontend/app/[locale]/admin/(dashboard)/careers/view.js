"use client";

import { apiErrorMessage } from "@/lib/errors";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import DataTable from "@/components/admin/DataTable";
import { Field } from "@/components/admin/Field";
import LocalizedField from "@/components/admin/LocalizedField";
import Modal from "@/components/admin/Modal";
import { useAdmin } from "@/components/admin/AdminProvider";
import Button from "@/components/ui/Button";
import { localized, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const emptyLocalized = () => ({ fr: "", ar: "", en: "" });
const emptyCareer = () => ({
  id: null,
  title: emptyLocalized(),
  sector: emptyLocalized(),
  description: emptyLocalized(),
  furtherStudies: emptyLocalized(),
  departments: [],
});

export default function CareersView({ locale, messages }) {
  const { ready, data, user, isAdmin, saveRecord, deleteRecord } = useAdmin();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(emptyCareer);
  const [error, setError] = useState("");

  if (!ready || !data || !user) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

  const rows = isAdmin
    ? data.careers
    : data.careers.filter((career) => career.departments.includes(user.department));

  const departmentName = (slug) => {
    const found = data.departments.find((item) => item.slug === slug);
    return found ? localized(found.name, locale) : slug;
  };

  const startCreate = () => {
    setDraft(emptyCareer());
    setError("");
    setOpen(true);
  };

  const startEdit = (career) => {
    setDraft({ ...emptyCareer(), ...career });
    setError("");
    setOpen(true);
  };

  const toggleDepartment = (slug) => {
    setDraft((current) => ({
      ...current,
      departments: current.departments.includes(slug)
        ? current.departments.filter((item) => item !== slug)
        : [...current.departments, slug],
    }));
  };

  const save = async () => {
    if (draft.title.fr.trim().length < 3) {
      setError(t(messages, "common.required"));
      return;
    }
    try {
      await saveRecord("careers", draft);
      toast.success(t(messages, "common.saved"));
      setOpen(false);
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const onDelete = async (career) => {
    if (!window.confirm(t(messages, "admin.deleteConfirmText"))) return;
    try {
      await deleteRecord("careers", career.id);
      toast.success(t(messages, "common.delete"));
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const columns = [
    {
      key: "title",
      label: t(messages, "admin.table.title"),
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{localized(row.title, locale)}</p>
          <p className="text-[11px] text-muted/75">{localized(row.sector, locale)}</p>
        </div>
      ),
    },
    {
      key: "departments",
      label: t(messages, "admin.table.department"),
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.departments.map((slug) => (
            <span key={slug} className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] text-muted">
              {departmentName(slug)}
            </span>
          ))}
        </div>
      ),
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
        title={t(messages, "admin.careers")}
        subtitle={t(messages, "careers.subtitle")}
        actions={
          <Button size="sm" onClick={startCreate}>
            <Plus aria-hidden="true" className="size-4" />
            {t(messages, "common.create")}
          </Button>
        }
      />

      <DataTable columns={columns} rows={rows} messages={messages} />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        messages={messages}
        size="lg"
        title={draft.id ? t(messages, "common.edit") : t(messages, "common.create")}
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
          <LocalizedField id="career-title" label={t(messages, "admin.form.title")} value={draft.title} onChange={(next) => setDraft({ ...draft, title: next })} required error={error} />
          <LocalizedField id="career-sector" label={t(messages, "careers.sector")} value={draft.sector} onChange={(next) => setDraft({ ...draft, sector: next })} />
          <LocalizedField id="career-description" label={t(messages, "admin.form.description")} value={draft.description} onChange={(next) => setDraft({ ...draft, description: next })} multiline />
          <LocalizedField id="career-further" label={t(messages, "programs.furtherStudies")} value={draft.furtherStudies} onChange={(next) => setDraft({ ...draft, furtherStudies: next })} multiline rows={2} />
          <Field id="career-departments" label={t(messages, "admin.form.department")}>
            <div className="flex flex-wrap gap-2">
              {data.departments.map((department) => {
                const active = draft.departments.includes(department.slug);
                return (
                  <button
                    key={department.slug}
                    type="button"
                    onClick={() => toggleDepartment(department.slug)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-full border px-3 py-1 text-xs font-semibold",
                      active ? "border-gold-500 bg-gold-50 text-brand-950" : "border-line text-muted",
                    )}
                  >
                    {localized(department.name, locale)}
                  </button>
                );
              })}
            </div>
          </Field>
        </div>
      </Modal>
    </>
  );
}
