"use client";

import { apiErrorMessage } from "@/lib/errors";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { Field, inputClass } from "@/components/admin/Field";
import LocalizedField from "@/components/admin/LocalizedField";
import StatusBadge from "@/components/admin/StatusBadge";
import { useAdmin } from "@/components/admin/AdminProvider";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { programSchema, flattenZodErrors } from "@/lib/validators";
import { localized, t } from "@/lib/i18n";
import { slugify } from "@/lib/utils";

const emptyLocalized = () => ({ fr: "", ar: "", en: "" });

const emptyProgram = (department) => ({
  id: null,
  title: emptyLocalized(),
  slug: "",
  department: department || "",
  level: "licence",
  duration: emptyLocalized(),
  credits: "",
  objectives: emptyLocalized(),
  skills: emptyLocalized(),
  accessConditions: emptyLocalized(),
  outline: emptyLocalized(),
  careers: [],
  furtherStudies: emptyLocalized(),
  accessUpdated: "",
  sourceUrl: "",
  status: "draft",
});

export default function ProgramEditor({ locale, messages, programId }) {
  const router = useRouter();
  const { ready, user, data, isAdmin, saveRecord, setStatus, deleteRecord } = useAdmin();
  const existing = data?.programs.find((item) => item.id === programId || item.slug === programId);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});

  if (!ready || !data || !user) {
    return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;
  }

  if (programId && !existing) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <p className="text-sm font-semibold text-ink">{t(messages, "programs.notFound")}</p>
        <Link href={`/${locale}/admin/programs`} className="mt-3 inline-block text-sm font-semibold text-gold-700">
          {t(messages, "common.back")}
        </Link>
      </div>
    );
  }

  if (!isAdmin && existing && existing.department !== user.department) {
    return <Alert tone="error">{t(messages, "admin.noPermission")}</Alert>;
  }

  const initial = existing
    ? { ...emptyProgram(existing.department), ...existing }
    : emptyProgram(!isAdmin ? user.department : "");
  const value = form || initial;

  const update = (field) => (next) => setForm({ ...value, [field]: next });

  const persist = async (status) => {
    const payload = {
      ...value,
      slug: value.slug || slugify(value.title.fr),
      status,
    };
    const parsed = programSchema(messages).safeParse({
      titleFr: payload.title.fr,
      slug: payload.slug,
      department: payload.department,
      level: payload.level,
      durationFr: payload.duration.fr,
      objectivesFr: payload.objectives.fr,
      skillsFr: payload.skills.fr,
      accessConditionsFr: payload.accessConditions.fr,
      accessUpdated: payload.accessUpdated,
      sourceUrl: payload.sourceUrl,
    });
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      toast.error(t(messages, "common.error"));
      return;
    }
    setErrors({});
    try {
      const saved = await saveRecord("programs", payload);
      if (status === "pending_review" && (!existing || existing.status === "draft")) {
        await setStatus("programs", String(saved._id || saved.id), status);
      }
      toast.success(
        status === "pending_review" ? t(messages, "admin.submitForReview") : t(messages, "common.saved"),
      );
      router.push(`/${locale}/admin/programs`);
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const onDelete = async () => {
    if (!window.confirm(t(messages, "admin.deleteConfirmText"))) return;
    try {
      await deleteRecord("programs", existing.id);
      toast.success(t(messages, "common.delete"));
      router.push(`/${locale}/admin/programs`);
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  return (
    <>
      <Link
        href={`/${locale}/admin/programs`}
        className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand-950"
      >
        <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
        {t(messages, "admin.programs")}
      </Link>

      <AdminPageHeader
        title={existing ? t(messages, "common.edit") : t(messages, "admin.newProgram")}
        subtitle={t(messages, "admin.form.localizedHint")}
        actions={
          <>
            {existing ? <StatusBadge status={existing.status} messages={messages} /> : null}
            {existing && isAdmin ? (
              <Button variant="ghost" size="sm" onClick={onDelete}>
                <Trash2 aria-hidden="true" className="size-4" />
                {t(messages, "common.delete")}
              </Button>
            ) : null}
            <Button variant="outline" size="sm" onClick={() => router.push(`/${locale}/admin/programs`)}>
              {t(messages, "common.cancel")}
            </Button>
            {(!existing || existing.status === "draft") ? (
              <Button variant="secondary" size="sm" onClick={() => persist("pending_review")}>
                <Send aria-hidden="true" className="size-4" />
                {t(messages, "admin.submitForReview")}
              </Button>
            ) : null}
            <Button size="sm" onClick={() => persist(existing?.status || "draft")}>
              <Save aria-hidden="true" className="size-4" />
              {t(messages, "common.save")}
            </Button>
          </>
        }
      />

      <div className="space-y-5">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <LocalizedField
                id="program-title"
                label={t(messages, "admin.form.title")}
                value={value.title}
                onChange={update("title")}
                required
                error={errors.titleFr}
              />
            </div>
            <Field id="program-slug" label={t(messages, "admin.form.slug")} required hint="a-z, 0-9, -">
              <input
                id="program-slug"
                type="text"
                dir="ltr"
                value={value.slug}
                onChange={(event) => update("slug")(event.target.value)}
                placeholder={slugify(value.title.fr)}
                className={inputClass(errors.slug)}
              />
            </Field>
            <Field id="program-department" label={t(messages, "admin.form.department")} required error={errors.department}>
              <select
                id="program-department"
                value={value.department}
                disabled={!isAdmin}
                onChange={(event) => update("department")(event.target.value)}
                className={inputClass(errors.department)}
              >
                <option value="">—</option>
                {data.departments.map((department) => (
                  <option key={department.slug} value={department.slug}>
                    {localized(department.name, locale)}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="program-level" label={t(messages, "admin.form.level")} required>
              <select
                id="program-level"
                value={value.level}
                onChange={(event) => update("level")(event.target.value)}
                className={inputClass()}
              >
                <option value="licence">{t(messages, "programs.levelLicence")}</option>
                <option value="master">{t(messages, "programs.levelMaster")}</option>
                <option value="other">{t(messages, "programs.levelOther")}</option>
              </select>
            </Field>
            <Field id="program-credits" label={t(messages, "programs.credits")}>
              <input
                id="program-credits"
                type="text"
                value={value.credits}
                onChange={(event) => update("credits")(event.target.value)}
                className={inputClass()}
              />
            </Field>
            <div className="sm:col-span-2">
              <LocalizedField
                id="program-duration"
                label={t(messages, "programs.duration")}
                value={value.duration}
                onChange={update("duration")}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-4 text-sm font-extrabold text-brand-950">{t(messages, "common.objectives")}</h2>
          <div className="space-y-4">
            <LocalizedField id="program-objectives" label={t(messages, "programs.objectives")} value={value.objectives} onChange={update("objectives")} multiline error={errors.objectivesFr} />
            <LocalizedField id="program-skills" label={t(messages, "programs.skills")} value={value.skills} onChange={update("skills")} multiline error={errors.skillsFr} />
            <LocalizedField id="program-access" label={t(messages, "programs.accessConditions")} value={value.accessConditions} onChange={update("accessConditions")} multiline error={errors.accessConditionsFr} />
            <LocalizedField id="program-outline" label={t(messages, "programs.outline")} value={value.outline} onChange={update("outline")} multiline />
            <Field id="program-careers" label={t(messages, "programs.careers")}>
              <div className="flex flex-wrap gap-2">
                {data.careers.map((career) => {
                  const active = (value.careers || []).includes(career.id);
                  return (
                    <button
                      key={career.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        update("careers")(
                          active
                            ? value.careers.filter((id) => id !== career.id)
                            : [...(value.careers || []), career.id],
                        )
                      }
                      className={`inline-flex min-h-11 items-center rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                        active ? "border-gold-500 bg-gold-50 text-brand-950" : "border-line text-muted hover:border-gold-400"
                      }`}
                    >
                      {localized(career.title, locale)}
                    </button>
                  );
                })}
              </div>
            </Field>
            <LocalizedField id="program-further" label={t(messages, "programs.furtherStudies")} value={value.furtherStudies} onChange={update("furtherStudies")} multiline />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-4 text-sm font-extrabold text-brand-950">{t(messages, "admin.form.sourceUrl")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="program-access-updated" label={t(messages, "admin.form.accessUpdated")}>
              <input
                id="program-access-updated"
                type="date"
                dir="ltr"
                value={value.accessUpdated}
                onChange={(event) => update("accessUpdated")(event.target.value)}
                className={inputClass()}
              />
            </Field>
            <Field id="program-source" label={t(messages, "admin.form.sourceUrl")} error={errors.sourceUrl}>
              <input
                id="program-source"
                type="url"
                dir="ltr"
                value={value.sourceUrl}
                onChange={(event) => update("sourceUrl")(event.target.value)}
                className={inputClass(errors.sourceUrl)}
              />
            </Field>
          </div>
        </section>
      </div>
    </>
  );
}
