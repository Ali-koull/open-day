"use client";

import { apiErrorMessage } from "@/lib/errors";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { eventSchema, flattenZodErrors } from "@/lib/validators";
import { localized, t } from "@/lib/i18n";
import { formatDate, formatTime } from "@/lib/utils";

const emptyLocalized = () => ({ fr: "", ar: "", en: "" });
const emptyEvent = (department) => ({
  id: null,
  title: emptyLocalized(),
  type: "conference",
  description: emptyLocalized(),
  date: "2026-11-21",
  startTime: "09:00",
  endTime: "10:00",
  location: emptyLocalized(),
  stand: emptyLocalized(),
  department: department || "",
  featured: false,
  status: "draft",
});

export default function EventsView({ locale, messages }) {
  const { ready, data, user, isAdmin, saveRecord, deleteRecord } = useAdmin();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(searchParams.get("new") === "1");
  const [draft, setDraft] = useState(() => emptyEvent(user?.department));
  const [errors, setErrors] = useState({});

  if (!ready || !data || !user) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

  const rows = (isAdmin
    ? data.events
    : data.events.filter((event) => !event.department || event.department === user.department)
  )
    .slice()
    .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));

  const update = (field) => (next) => setDraft((current) => ({ ...current, [field]: next }));

  const startEdit = (event) => {
    setDraft({ ...emptyEvent(), ...event });
    setErrors({});
    setOpen(true);
  };

  const save = async () => {
    const parsed = eventSchema(messages).safeParse({
      titleFr: draft.title.fr,
      type: draft.type,
      date: draft.date,
      startTime: draft.startTime,
      endTime: draft.endTime,
      locationFr: draft.location.fr,
      department: draft.department,
      descriptionFr: draft.description.fr,
      featured: draft.featured,
    });
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      return;
    }
    setErrors({});
    try {
      await saveRecord("events", draft);
      toast.success(t(messages, "common.saved"));
      setOpen(false);
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const onDelete = async (event) => {
    if (!window.confirm(t(messages, "admin.deleteConfirmText"))) return;
    try {
      await deleteRecord("events", event.id);
      toast.success(t(messages, "common.delete"));
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const departmentName = (slug) => {
    const found = data.departments.find((item) => item.slug === slug);
    return found ? localized(found.name, locale) : "—";
  };

  const columns = [
    {
      key: "title",
      label: t(messages, "admin.table.title"),
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{localized(row.title, locale)}</p>
          <p className="text-[11px] text-muted/75">
            {t(messages, `openDay.eventTypes.${row.type}`)}
            {row.featured ? ` · ${t(messages, "openDay.featured")}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "date",
      label: t(messages, "admin.form.date"),
      render: (row) => (
        <span className="text-xs text-muted">
          {formatDate(row.date, locale)}
          <br />
          <span dir="ltr" className="text-[11px] text-muted/75">
            {row.startTime} – {row.endTime}
          </span>
        </span>
      ),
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
          <StatusActions collection="events" record={row} messages={messages} />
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
        title={t(messages, "admin.events")}
        subtitle={t(messages, "openDay.subtitle")}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setDraft(emptyEvent(user.department));
              setErrors({});
              setOpen(true);
            }}
          >
            <Plus aria-hidden="true" className="size-4" />
            {t(messages, "admin.newEvent")}
          </Button>
        }
      />

      <DataTable columns={columns} rows={rows} messages={messages} />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        messages={messages}
        size="lg"
        title={draft.id ? t(messages, "common.edit") : t(messages, "admin.newEvent")}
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
          <LocalizedField id="event-title" label={t(messages, "admin.form.title")} value={draft.title} onChange={update("title")} required error={errors.titleFr} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="event-type" label={t(messages, "admin.form.type")}>
              <select id="event-type" value={draft.type} onChange={(event) => update("type")(event.target.value)} className={inputClass()}>
                {["conference", "presentation", "visit", "demonstration", "other"].map((type) => (
                  <option key={type} value={type}>
                    {t(messages, `openDay.eventTypes.${type}`)}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="event-department" label={t(messages, "admin.form.department")}>
              <select
                id="event-department"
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
            <Field id="event-date" label={t(messages, "admin.form.date")} required error={errors.date}>
              <input id="event-date" type="date" dir="ltr" value={draft.date} onChange={(event) => update("date")(event.target.value)} className={inputClass(errors.date)} />
            </Field>
            <LocalizedField
              id="event-stand"
              label={t(messages, "admin.form.stand")}
              value={
                draft.stand && typeof draft.stand === "object"
                  ? draft.stand
                  : emptyLocalized()
              }
              onChange={update("stand")}
            />
            <Field id="event-start" label={t(messages, "admin.form.startTime")} required error={errors.startTime}>
              <input id="event-start" type="time" dir="ltr" value={draft.startTime} onChange={(event) => update("startTime")(event.target.value)} className={inputClass(errors.startTime)} />
            </Field>
            <Field id="event-end" label={t(messages, "admin.form.endTime")} required error={errors.endTime}>
              <input id="event-end" type="time" dir="ltr" value={draft.endTime} onChange={(event) => update("endTime")(event.target.value)} className={inputClass(errors.endTime)} />
            </Field>
          </div>
          <LocalizedField id="event-location" label={t(messages, "admin.form.location")} value={draft.location} onChange={update("location")} error={errors.locationFr} />
          <LocalizedField id="event-description" label={t(messages, "admin.form.description")} value={draft.description} onChange={update("description")} multiline error={errors.descriptionFr} />
          <label className="flex items-center gap-2 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={Boolean(draft.featured)}
              onChange={(event) => update("featured")(event.target.checked)}
              className="size-4 rounded border-line"
            />
            {t(messages, "openDay.featured")}
          </label>
        </div>
      </Modal>
    </>
  );
}
