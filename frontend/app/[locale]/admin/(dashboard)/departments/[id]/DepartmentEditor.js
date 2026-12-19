"use client";

import { apiErrorMessage } from "@/lib/errors";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { Field, inputClass } from "@/components/admin/Field";
import LocalizedField from "@/components/admin/LocalizedField";
import StatusBadge from "@/components/admin/StatusBadge";
import { useAdmin } from "@/components/admin/AdminProvider";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { departmentSchema, flattenZodErrors } from "@/lib/validators";
import { t } from "@/lib/i18n";

export default function DepartmentEditor({ locale, messages, departmentId }) {
  const router = useRouter();
  const { ready, data, user, isAdmin, saveRecord } = useAdmin();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});

  if (!ready || !data || !user) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

  const department = data.departments.find(
    (item) => item.id === departmentId || item.slug === departmentId,
  );

  if (!department) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <p className="text-sm font-semibold text-ink">{t(messages, "common.notFoundTitle")}</p>
        <Link href={`/${locale}/admin/departments`} className="mt-3 inline-block text-sm font-semibold text-gold-700">
          {t(messages, "common.back")}
        </Link>
      </div>
    );
  }

  if (!isAdmin && department.slug !== user.department) {
    return <Alert tone="error">{t(messages, "admin.noPermission")}</Alert>;
  }

  const value = form || department;
  const update = (field) => (next) => setForm({ ...value, [field]: next });

  const save = async () => {
    const parsed = departmentSchema(messages).safeParse({
      nameFr: value.name.fr,
      slug: value.slug,
      taglineFr: value.tagline.fr,
      descriptionFr: value.description.fr,
      accentColor: value.accentColor,
    });
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      toast.error(t(messages, "common.error"));
      return;
    }
    setErrors({});
    try {
      await saveRecord("departments", value);
      toast.success(t(messages, "common.saved"));
      router.push(`/${locale}/admin/departments`);
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  return (
    <>
      <Link
        href={`/${locale}/admin/departments`}
        className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand-950"
      >
        <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
        {t(messages, "admin.departments")}
      </Link>

      <AdminPageHeader
        title={t(messages, "admin.editDepartment")}
        subtitle={t(messages, "admin.form.localizedHint")}
        actions={
          <>
            <StatusBadge status={value.status} messages={messages} />
            <Button size="sm" onClick={save}>
              <Save aria-hidden="true" className="size-4" />
              {t(messages, "admin.saveChanges")}
            </Button>
          </>
        }
      />

      <div className="space-y-5">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <LocalizedField id="dept-name" label={t(messages, "common.name")} value={value.name} onChange={update("name")} required error={errors.nameFr} />
            </div>
            <Field id="dept-slug" label={t(messages, "admin.form.slug")} required error={errors.slug} hint="a-z, 0-9, -">
              <input
                id="dept-slug"
                type="text"
                dir="ltr"
                value={value.slug}
                onChange={(event) => update("slug")(event.target.value)}
                className={inputClass(errors.slug)}
              />
            </Field>
            <Field id="dept-color" label={t(messages, "admin.form.accentColor")} error={errors.accentColor}>
              <div className="flex items-center gap-2">
                <input
                  id="dept-color"
                  type="color"
                  value={value.accentColor}
                  onChange={(event) => update("accentColor")(event.target.value)}
                  className="h-9 w-12 rounded border border-line bg-surface p-0.5"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={value.accentColor}
                  onChange={(event) => update("accentColor")(event.target.value)}
                  className={inputClass(errors.accentColor)}
                />
              </div>
            </Field>
            <div className="sm:col-span-2">
              <LocalizedField id="dept-tagline" label={t(messages, "admin.form.tagline")} value={value.tagline} onChange={update("tagline")} error={errors.taglineFr} />
            </div>
            <div className="sm:col-span-2">
              <LocalizedField id="dept-description" label={t(messages, "admin.form.description")} value={value.description} onChange={update("description")} multiline rows={5} error={errors.descriptionFr} />
            </div>
            <div className="sm:col-span-2">
              <LocalizedField id="dept-domains" label={t(messages, "admin.form.scientificDomains")} value={value.domains} onChange={update("domains")} multiline />
            </div>
            <div className="sm:col-span-2">
              <LocalizedField id="dept-organization" label={t(messages, "admin.form.organization")} value={value.organization} onChange={update("organization")} multiline />
            </div>
            <div className="sm:col-span-2">
              <LocalizedField id="dept-labs" label={t(messages, "admin.form.labs")} value={value.labs} onChange={update("labs")} multiline />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
