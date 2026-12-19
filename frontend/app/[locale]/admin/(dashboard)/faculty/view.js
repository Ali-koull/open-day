"use client";

import { apiErrorMessage } from "@/lib/errors";
import { useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { Field, inputClass } from "@/components/admin/Field";
import LocalizedField from "@/components/admin/LocalizedField";
import { useAdmin } from "@/components/admin/AdminProvider";
import Button from "@/components/ui/Button";
import { flattenZodErrors, facultySchema } from "@/lib/validators";
import { t } from "@/lib/i18n";

export default function FacultyView({ locale, messages }) {
  const { ready, data, updateFaculty } = useAdmin();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});

  if (!ready || !data || !data.faculty) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

  const value = form || data.faculty;
  const update = (field) => (next) => setForm({ ...value, [field]: next });
  const updateContact = (field) => (next) =>
    setForm({ ...value, contacts: { ...value.contacts, [field]: next } });
  const updateAccess = (field) => (next) =>
    setForm({ ...value, access: { ...value.access, [field]: next } });

  const save = async () => {
    const parsed = facultySchema(messages).safeParse({
      nameFr: value.name.fr,
      sloganFr: value.slogan.fr,
      introFr: value.intro.fr,
      deanMessageFr: value.deanMessage.fr,
      email: value.contacts.email,
      phone: value.contacts.phone,
      addressFr: value.contacts.address.fr,
    });
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      toast.error(t(messages, "common.error"));
      return;
    }
    setErrors({});
    try {
      await updateFaculty(value);
      toast.success(t(messages, "common.saved"));
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  return (
    <>
      <AdminPageHeader
        title={t(messages, "admin.faculty")}
        subtitle={t(messages, "admin.form.localizedHint")}
        actions={
          <Button size="sm" onClick={save}>
            <Save aria-hidden="true" className="size-4" />
            {t(messages, "admin.saveChanges")}
          </Button>
        }
      />

      <div className="space-y-5">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="space-y-4">
            <LocalizedField id="faculty-name" label={t(messages, "common.name")} value={value.name} onChange={update("name")} required error={errors.nameFr} />
            <LocalizedField id="faculty-university" label={t(messages, "meta.university")} value={value.university} onChange={update("university")} />
            <LocalizedField id="faculty-slogan" label={t(messages, "admin.form.tagline")} value={value.slogan} onChange={update("slogan")} error={errors.sloganFr} />
            <LocalizedField id="faculty-intro" label={t(messages, "admin.form.description")} value={value.intro} onChange={update("intro")} multiline error={errors.introFr} />
            <LocalizedField id="faculty-mission" label={t(messages, "faculty.missionTitle")} value={value.mission} onChange={update("mission")} multiline />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-4 text-sm font-extrabold text-brand-950">{t(messages, "home.deanTitle")}</h2>
          <div className="space-y-4">
            <Field id="faculty-dean-name" label={t(messages, "common.name")}>
              <input
                id="faculty-dean-name"
                type="text"
                value={value.deanName}
                onChange={(event) => setForm({ ...value, deanName: event.target.value })}
                className={inputClass()}
              />
            </Field>
            <LocalizedField id="faculty-dean-role" label={t(messages, "admin.form.deanRole")} value={value.deanRole} onChange={update("deanRole")} />
            <LocalizedField id="faculty-dean-message" label={t(messages, "home.deanTitle")} value={value.deanMessage} onChange={update("deanMessage")} multiline rows={5} error={errors.deanMessageFr} />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-4 text-sm font-extrabold text-brand-950">{t(messages, "common.contacts")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="faculty-email" label={t(messages, "common.email")} error={errors.email}>
              <input
                id="faculty-email"
                type="email"
                dir="ltr"
                value={value.contacts.email}
                onChange={(event) => updateContact("email")(event.target.value)}
                className={inputClass(errors.email)}
              />
            </Field>
            <Field id="faculty-phone" label={t(messages, "common.phone")} error={errors.phone}>
              <input
                id="faculty-phone"
                type="tel"
                dir="ltr"
                value={value.contacts.phone}
                onChange={(event) => updateContact("phone")(event.target.value)}
                className={inputClass(errors.phone)}
              />
            </Field>
            <div className="sm:col-span-2">
              <LocalizedField id="faculty-address" label={t(messages, "common.address")} value={value.contacts.address} onChange={updateContact("address")} multiline rows={2} error={errors.addressFr} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-4 text-sm font-extrabold text-brand-950">{t(messages, "nav.access")}</h2>
          <div className="space-y-4">
            <LocalizedField id="faculty-transport" label={t(messages, "access.transportTitle")} value={value.access.transport} onChange={updateAccess("transport")} multiline rows={2} />
            <LocalizedField id="faculty-parking" label={t(messages, "access.parkingTitle")} value={value.access.parking} onChange={updateAccess("parking")} multiline rows={2} />
            <LocalizedField id="faculty-hours" label={t(messages, "access.hoursTitle")} value={value.access.hours} onChange={updateAccess("hours")} multiline rows={2} />
            <Field id="faculty-map-url" label={t(messages, "admin.form.sourceUrl")}>
              <input
                id="faculty-map-url"
                type="url"
                dir="ltr"
                value={value.access.mapUrl}
                onChange={(event) => updateAccess("mapUrl")(event.target.value)}
                className={inputClass()}
              />
            </Field>
          </div>
        </section>
      </div>
    </>
  );
}
