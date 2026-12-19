"use client";

import { apiErrorMessage } from "@/lib/errors";
import { useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { Field, inputClass } from "@/components/admin/Field";
import { useAdmin } from "@/components/admin/AdminProvider";
import Button from "@/components/ui/Button";
import { flattenZodErrors, profileSchema } from "@/lib/validators";
import { localized, t } from "@/lib/i18n";

export default function ProfileView({ locale, messages }) {
  const { ready, user, data, updateProfile, changePassword } = useAdmin();
  const [info, setInfo] = useState(null);
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});

  if (!ready || !user) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

  const value = info || { name: user.name, email: user.email };
  const update = (field) => (event) => setInfo({ ...value, [field]: event.target.value });
  const department = user.department
    ? data?.departments?.find((item) => item.slug === user.department)
    : null;
  const departmentLabel = user.department
    ? department
      ? localized(department.name, locale)
      : user.department
    : "";

  const saveInfo = async () => {
    if (value.name.trim().length < 2) {
      setErrors({ name: t(messages, "common.required") });
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.email)) {
      setErrors({ email: t(messages, "admin.email") });
      return;
    }
    setErrors({});
    try {
      await updateProfile({ name: value.name.trim(), email: value.email.trim() });
      toast.success(t(messages, "common.saved"));
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const savePassword = async () => {
    const parsed = profileSchema(messages).safeParse(passwords);
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      return;
    }
    setErrors({});
    const ok = await changePassword(passwords.currentPassword, passwords.newPassword);
    if (!ok) {
      setErrors({ currentPassword: t(messages, "admin.loginError") });
      return;
    }
    setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    toast.success(t(messages, "admin.profile.passwordChanged"));
  };

  return (
    <>
      <AdminPageHeader title={t(messages, "admin.profile.title")} subtitle={t(messages, "admin.profile.subtitle")} />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.profile.title")}</h2>
          <div className="mt-4 space-y-4">
            <Field id="profile-name" label={t(messages, "admin.profile.name")} error={errors.name}>
              <input id="profile-name" type="text" value={value.name} onChange={update("name")} className={inputClass(errors.name)} />
            </Field>
            <Field id="profile-email" label={t(messages, "admin.profile.email")} error={errors.email}>
              <input id="profile-email" type="email" dir="ltr" value={value.email} onChange={update("email")} className={inputClass(errors.email)} />
            </Field>
            <div className="rounded-xl bg-ivory p-3 text-xs text-muted">
              <p className="font-semibold text-ink">
                {t(messages, "admin.users.role")} :{" "}
                {user.role === "admin" ? t(messages, "admin.roleAdmin") : t(messages, "admin.roleManager")}
              </p>
              {user.department ? <p className="mt-0.5">{t(messages, "admin.users.department")} : {departmentLabel}</p> : null}
            </div>
            <Button size="sm" onClick={saveInfo}>
              <Save aria-hidden="true" className="size-4" />
              {t(messages, "admin.saveChanges")}
            </Button>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.profile.changePassword")}</h2>
          <div className="mt-4 space-y-4">
            <Field id="profile-current" label={t(messages, "admin.profile.currentPassword")} error={errors.currentPassword}>
              <input
                id="profile-current"
                type="password"
                dir="ltr"
                autoComplete="current-password"
                value={passwords.currentPassword}
                onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })}
                className={inputClass(errors.currentPassword)}
              />
            </Field>
            <Field id="profile-new" label={t(messages, "admin.profile.newPassword")} error={errors.newPassword}>
              <input
                id="profile-new"
                type="password"
                dir="ltr"
                autoComplete="new-password"
                value={passwords.newPassword}
                onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })}
                className={inputClass(errors.newPassword)}
              />
            </Field>
            <Field id="profile-confirm" label={t(messages, "admin.profile.confirmPassword")} error={errors.confirmPassword}>
              <input
                id="profile-confirm"
                type="password"
                dir="ltr"
                autoComplete="new-password"
                value={passwords.confirmPassword}
                onChange={(event) => setPasswords({ ...passwords, confirmPassword: event.target.value })}
                className={inputClass(errors.confirmPassword)}
              />
            </Field>
            <Button size="sm" onClick={savePassword}>
              <Save aria-hidden="true" className="size-4" />
              {t(messages, "admin.profile.changePassword")}
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
