"use client";

import { apiErrorMessage } from "@/lib/errors";
import { useState } from "react";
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
import { flattenZodErrors, newsSchema } from "@/lib/validators";
import { localized, t } from "@/lib/i18n";
import { formatDate, slugify } from "@/lib/utils";

const images = [
  "/images/news/calendrier.jpg",
  "/images/news/mobilite.jpg",
  "/images/news/seminaire.jpg",
  "/images/news/examens.jpg",
  "/images/news/ats.jpg",
  "/images/news/enseignants.jpg",
  "/images/news/etudiants.jpg",
  "/images/news/confia.jpg",
];

const emptyLocalized = () => ({ fr: "", ar: "", en: "" });
const emptyNews = () => ({
  id: null,
  title: emptyLocalized(),
  slug: "",
  summary: emptyLocalized(),
  body: emptyLocalized(),
  coverImage: images[0],
  publishDate: new Date().toISOString().slice(0, 10),
  author: "",
  status: "draft",
});

export default function NewsView({ locale, messages }) {
  const { ready, data, isAdmin, saveRecord, deleteRecord } = useAdmin();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(emptyNews);
  const [errors, setErrors] = useState({});

  if (!ready || !data) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

  const rows = data.news.slice().sort((a, b) => (b.publishDate || "").localeCompare(a.publishDate || ""));
  const update = (field) => (next) => setDraft((current) => ({ ...current, [field]: next }));

  const startEdit = (item) => {
    setDraft({ ...emptyNews(), ...item });
    setErrors({});
    setOpen(true);
  };

  const save = async () => {
    const payload = { ...draft, slug: draft.slug || slugify(draft.title.fr) };
    const parsed = newsSchema(messages).safeParse({
      titleFr: payload.title.fr,
      slug: payload.slug,
      summaryFr: payload.summary.fr,
      bodyFr: payload.body.fr,
      publishDate: payload.publishDate,
    });
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      return;
    }
    setErrors({});
    setDraft(payload);
    try {
      await saveRecord("news", payload);
      toast.success(t(messages, "common.saved"));
      setOpen(false);
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const onDelete = async (item) => {
    if (!window.confirm(t(messages, "admin.deleteConfirmText"))) return;
    try {
      await deleteRecord("news", item.id);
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
          <p className="max-w-sm font-semibold text-ink">{localized(row.title, locale)}</p>
          <p className="text-[11px] text-muted/75" dir="ltr">{row.slug}</p>
        </div>
      ),
    },
    {
      key: "publishDate",
      label: t(messages, "admin.form.publishDate"),
      render: (row) => <span className="text-xs text-muted">{formatDate(row.publishDate, locale)}</span>,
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
          <StatusActions collection="news" record={row} messages={messages} />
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
        title={t(messages, "admin.news")}
        subtitle={t(messages, "news.subtitle")}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setDraft(emptyNews());
              setErrors({});
              setOpen(true);
            }}
          >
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
          <LocalizedField id="news-title" label={t(messages, "admin.form.title")} value={draft.title} onChange={update("title")} required error={errors.titleFr} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="news-slug" label={t(messages, "admin.form.slug")} error={errors.slug} hint="a-z, 0-9, -">
              <input
                id="news-slug"
                type="text"
                dir="ltr"
                value={draft.slug}
                onChange={(event) => update("slug")(event.target.value)}
                placeholder={slugify(draft.title.fr)}
                className={inputClass(errors.slug)}
              />
            </Field>
            <Field id="news-date" label={t(messages, "admin.form.publishDate")}>
              <input id="news-date" type="date" dir="ltr" value={draft.publishDate} onChange={(event) => update("publishDate")(event.target.value)} className={inputClass()} />
            </Field>
            <Field id="news-author" label={t(messages, "admin.form.author")}>
              <input id="news-author" type="text" value={draft.author} onChange={(event) => update("author")(event.target.value)} className={inputClass()} />
            </Field>
            <Field id="news-cover" label={t(messages, "admin.form.coverImage")}>
              <select id="news-cover" value={draft.coverImage} onChange={(event) => update("coverImage")(event.target.value)} className={inputClass()}>
                {images.map((image) => (
                  <option key={image} value={image}>
                    {image.replace("/images/", "")}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <LocalizedField id="news-summary" label={t(messages, "admin.form.summary")} value={draft.summary} onChange={update("summary")} multiline rows={3} error={errors.summaryFr} />
          <LocalizedField id="news-body" label={t(messages, "admin.form.body")} value={draft.body} onChange={update("body")} multiline rows={8} error={errors.bodyFr} hint="HTML" />
        </div>
      </Modal>
    </>
  );
}
