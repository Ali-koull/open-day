"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Send } from "lucide-react";
import { toast } from "sonner";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { ApiError, postContact } from "@/lib/api";
import { contactSchema, flattenZodErrors } from "@/lib/validators";
import { localized, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const initial = { name: "", email: "", department: "", message: "", website: "" };

export default function ContactForm({ departments, locale, messages }) {
  const searchParams = useSearchParams();
  const [values, setValues] = useState({
    ...initial,
    department: searchParams.get("department") || "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [formError, setFormError] = useState("");

  const update = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      return;
    }
    setStatus("sending");
    try {
      const department = departments.find((item) => item.slug === values.department);
      await postContact({
        name: values.name,
        email: values.email,
        departmentId: department?.id || undefined,
        message: values.message,
        website: values.website,
      });
      setStatus("success");
      setValues(initial);
      toast.success(t(messages, "contact.successTitle"));
    } catch (error) {
      setStatus("error");
      if (error instanceof ApiError && error.status === 429) {
        setFormError(t(messages, "contact.errorRate"));
      } else {
        setFormError(t(messages, "contact.errorGeneric"));
      }
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-white text-emerald-600">
          <CheckCircle2 aria-hidden="true" className="size-7" />
        </span>
        <h2 className="mt-4 text-xl font-extrabold text-emerald-900">
          {t(messages, "contact.successTitle")}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-emerald-800">
          {t(messages, "contact.successText")}
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          {t(messages, "contact.sendAnother")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <p className="text-xs text-slate-500">{t(messages, "common.mandatory")}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field
          id="contact-name"
          label={t(messages, "contact.nameLabel")}
          optionalLabel={t(messages, "common.optional")}
          error={errors.name}
        >
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={update("name")}
            aria-invalid={Boolean(errors.name)}
            className={inputClass(errors.name)}
          />
        </Field>
        <Field
          id="contact-email"
          label={t(messages, "contact.emailLabel")}
          optionalLabel={t(messages, "common.optional")}
          error={errors.email}
        >
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            dir="ltr"
            value={values.email}
            onChange={update("email")}
            aria-invalid={Boolean(errors.email)}
            className={inputClass(errors.email)}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field
            id="contact-department"
            label={t(messages, "contact.departmentLabel")}
            optionalLabel={t(messages, "common.optional")}
            error={errors.department}
          >
            <select
              id="contact-department"
              value={values.department}
              onChange={update("department")}
              className={inputClass(errors.department)}
            >
              <option value="">{t(messages, "common.allDepartments")}</option>
              {departments.map((department) => (
                <option key={department.slug} value={department.slug}>
                  {localized(department.name, locale)}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field
            id="contact-message"
            label={t(messages, "contact.messageLabel")}
            required
            error={errors.message}
            hint={`${values.message.trim().length}/1000`}
          >
            <textarea
              id="contact-message"
              rows={6}
              value={values.message}
              onChange={update("message")}
              placeholder={t(messages, "contact.messagePlaceholder")}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "contact-message-error" : undefined}
              className={inputClass(errors.message)}
            />
          </Field>
        </div>
      </div>

      {/* Honeypot: hidden from humans, tempting for bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={update("website")}
        />
      </div>

      <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
        {t(messages, "contact.privacyNotice")}
      </p>

      {formError ? (
        <Alert tone="error" className="mt-4">
          {formError}
        </Alert>
      ) : null}

      <div className="mt-5">
        <Button type="submit" size="lg" disabled={status === "sending"}>
          <Send aria-hidden="true" className="size-4" />
          {status === "sending" ? t(messages, "common.sending") : t(messages, "common.submit")}
        </Button>
      </div>
    </form>
  );
}

function Field({ id, label, required, optionalLabel, error, hint, children }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-bold uppercase tracking-wide text-slate-600">
          {label} {required ? <span className="text-red-500">*</span> : null}
          {optionalLabel ? <span className="font-normal normal-case text-slate-400"> ({optionalLabel})</span> : null}
        </label>
        {hint ? <span className="text-[11px] text-slate-400">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function inputClass(error) {
  return cn(
    "w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400",
    error ? "border-red-400" : "border-slate-300",
  );
}
