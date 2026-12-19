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
import { faqSchema, flattenZodErrors } from "@/lib/validators";
import { localized, t } from "@/lib/i18n";

const emptyLocalized = () => ({ fr: "", ar: "", en: "" });
const emptyFaq = () => ({
  id: null,
  question: emptyLocalized(),
  answer: emptyLocalized(),
  category: "newStudents",
  order: 99,
  status: "draft",
});

export default function FaqsView({ locale, messages }) {
  const { ready, data, isAdmin, saveRecord, deleteRecord } = useAdmin();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(emptyFaq);
  const [errors, setErrors] = useState({});

  if (!ready || !data) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

  const rows = data.faqs.slice().sort((a, b) => a.order - b.order);
  const update = (field) => (next) => setDraft((current) => ({ ...current, [field]: next }));

  const startEdit = (faq) => {
    setDraft({ ...emptyFaq(), ...faq });
    setErrors({});
    setOpen(true);
  };

  const save = async () => {
    const parsed = faqSchema(messages).safeParse({
      questionFr: draft.question.fr,
      answerFr: draft.answer.fr,
      category: draft.category,
      order: draft.order,
    });
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      return;
    }
    setErrors({});
    try {
      await saveRecord("faqs", draft);
      toast.success(t(messages, "common.saved"));
      setOpen(false);
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const onDelete = async (faq) => {
    if (!window.confirm(t(messages, "admin.deleteConfirmText"))) return;
    try {
      await deleteRecord("faqs", faq.id);
      toast.success(t(messages, "common.delete"));
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const columns = [
    {
      key: "question",
      label: t(messages, "admin.form.question"),
      render: (row) => <p className="max-w-md font-semibold text-ink">{localized(row.question, locale)}</p>,
    },
    {
      key: "category",
      label: t(messages, "admin.form.category"),
      render: (row) => (
        <span className="text-xs text-muted">{t(messages, `faq.categories.${row.category}`)}</span>
      ),
    },
    {
      key: "order",
      label: t(messages, "admin.form.order"),
      render: (row) => <span className="text-xs text-muted">{row.order}</span>,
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
          <StatusActions collection="faqs" record={row} messages={messages} />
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
        title={t(messages, "admin.faqs")}
        subtitle={t(messages, "faq.subtitle")}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setDraft(emptyFaq());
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
          <LocalizedField id="faq-question" label={t(messages, "admin.form.question")} value={draft.question} onChange={update("question")} required error={errors.questionFr} />
          <LocalizedField id="faq-answer" label={t(messages, "admin.form.answer")} value={draft.answer} onChange={update("answer")} multiline rows={5} required error={errors.answerFr} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="faq-category" label={t(messages, "admin.form.category")}>
              <select id="faq-category" value={draft.category} onChange={(event) => update("category")(event.target.value)} className={inputClass()}>
                {["newStudents", "parents", "orientation", "practical"].map((category) => (
                  <option key={category} value={category}>
                    {t(messages, `faq.categories.${category}`)}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="faq-order" label={t(messages, "admin.form.order")} error={errors.order}>
              <input
                id="faq-order"
                type="number"
                min="0"
                max="999"
                value={draft.order}
                onChange={(event) => update("order")(event.target.value)}
                className={inputClass(errors.order)}
              />
            </Field>
          </div>
        </div>
      </Modal>
    </>
  );
}
