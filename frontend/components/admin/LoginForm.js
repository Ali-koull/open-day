"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LockKeyhole, Mail } from "lucide-react";
import { toast } from "sonner";
import { useAdmin } from "@/components/admin/AdminProvider";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const inputClass =
  "min-h-11 w-full rounded-xl border border-line bg-surface py-2.5 ps-9 pe-3 text-sm text-ink transition-colors hover:border-gold-400";

const labelClass =
  "mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700 rtl:tracking-normal rtl:normal-case";

export default function LoginForm({ locale, messages }) {
  const { ready, user, login } = useAdmin();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (ready && user && !pending) {
      window.location.replace(`/${locale}/admin`);
    }
  }, [ready, user, pending, locale]);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (attempts >= 5) {
      setError(t(messages, "admin.loginRate"));
      return;
    }
    setPending(true);
    const result = await login(values.email, values.password);
    if (result.ok) {
      toast.success(t(messages, "admin.welcome"));
      window.location.replace(`/${locale}/admin`);
      return;
    }
    setPending(false);
    setAttempts((value) => value + 1);
    setError(t(messages, "admin.loginError"));
  };

  return (
    <div className="grid min-h-screen bg-ivory lg:grid-cols-2">
      <div className="on-dark relative hidden flex-col justify-between overflow-hidden bg-brand-950 p-12 text-brand-100 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-24 -top-24 size-96 rounded-full border-[36px] border-gold-500/10"
        />
        <Link href={`/${locale}`} className="relative inline-flex min-h-11 items-center gap-2.5 text-white">
          <span className="grid size-11 place-items-center rounded-xl bg-gold-500 font-serif text-sm font-bold text-brand-950">
            OD
          </span>
          <span className="font-serif text-base font-bold">{t(messages, "meta.siteName")}</span>
        </Link>
        <div className="relative max-w-md">
          <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-white">
            {t(messages, "admin.loginTitle")}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-brand-200">
            {t(messages, "admin.loginSubtitle")}
          </p>
          <ul className="mt-6 space-y-2 text-sm text-brand-200">
            <li>· {t(messages, "admin.programs")} · {t(messages, "admin.departments")}</li>
            <li>· {t(messages, "admin.news")} · {t(messages, "admin.events")} · {t(messages, "admin.resources")}</li>
            <li>· {t(messages, "admin.messages.title")} · {t(messages, "admin.stats.visits")}</li>
          </ul>
        </div>
        <p className="relative text-xs text-brand-300">{t(messages, "footer.noCookies")}</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link
            href={`/${locale}`}
            className="mb-6 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-gold-700 transition-colors hover:text-brand-950"
          >
            <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
            {t(messages, "admin.backToSite")}
          </Link>

          <form
            onSubmit={onSubmit}
            noValidate
            className="rounded-3xl border border-line bg-surface p-7 shadow-[var(--shadow-elevated)]"
          >
            <h1 className="font-serif text-2xl font-bold tracking-tight text-brand-950">
              {t(messages, "admin.loginTitle")}
            </h1>
            <p className="mt-1 text-sm text-muted">{t(messages, "admin.loginSubtitle")}</p>

            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className={labelClass}>
                  {t(messages, "admin.email")}
                </label>
                <div className="relative">
                  <Mail aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted/75" />
                  <input
                    id="admin-email"
                    type="email"
                    dir="ltr"
                    autoComplete="username"
                    required
                    value={values.email}
                    onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="admin-password" className={labelClass}>
                  {t(messages, "admin.password")}
                </label>
                <div className="relative">
                  <LockKeyhole aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted/75" />
                  <input
                    id="admin-password"
                    type="password"
                    dir="ltr"
                    autoComplete="current-password"
                    required
                    value={values.password}
                    onChange={(event) => setValues((current) => ({ ...current, password: event.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {error ? (
              <Alert tone="error" className="mt-4">
                {error}
              </Alert>
            ) : null}

            <Button type="submit" size="lg" className="mt-5 w-full" disabled={pending || !ready}>
              {pending ? t(messages, "admin.signingIn") : t(messages, "admin.signIn")}
            </Button>

            <p className="mt-4 rounded-xl border border-line bg-ivory p-3 text-xs leading-relaxed text-muted">
              {t(messages, "admin.demoHint")}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
