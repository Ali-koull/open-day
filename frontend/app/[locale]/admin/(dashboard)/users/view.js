"use client";

import { useState } from "react";
import { KeyRound, Pencil, Plus, Power } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import DataTable from "@/components/admin/DataTable";
import { Field, inputClass } from "@/components/admin/Field";
import Modal from "@/components/admin/Modal";
import StatusBadge from "@/components/admin/StatusBadge";
import { useAdmin } from "@/components/admin/AdminProvider";
import Button from "@/components/ui/Button";
import { flattenZodErrors, userSchema } from "@/lib/validators";
import { localized, t } from "@/lib/i18n";

const emptyUser = () => ({
  id: null,
  name: "",
  email: "",
  role: "manager",
  department: "",
  active: true,
  password: "",
});

export default function UsersView({ locale, messages }) {
  const { ready, data, saveRecord, setUserActive, resetUserPassword } = useAdmin();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(emptyUser);
  const [errors, setErrors] = useState({});

  if (!ready || !data) return <div className="h-64 animate-pulse rounded-2xl bg-white" />;

  const update = (field) => (next) => setDraft((current) => ({ ...current, [field]: next }));

  const departmentName = (slug) => {
    if (!slug) return "—";
    const found = data.departments.find((item) => item.slug === slug);
    return found ? localized(found.name, locale) : slug;
  };

  const startEdit = (item) => {
    setDraft({ ...emptyUser(), ...item });
    setErrors({});
    setOpen(true);
  };

  const save = async () => {
    const parsed = userSchema.safeParse({
      name: draft.name,
      email: draft.email,
      role: draft.role,
      department: draft.department,
    });
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      return;
    }
    setErrors({});
    try {
      await saveRecord("users", {
        ...draft,
        department: draft.role === "admin" ? null : draft.department || null,
      });
      toast.success(t(messages, "common.saved"));
      setOpen(false);
    } catch (error) {
      toast.error(error?.message || t(messages, "common.error"));
    }
  };

  const toggleActive = async (item) => {
    try {
      await setUserActive(item.id, !item.active);
      toast.success(t(messages, "common.saved"));
    } catch (error) {
      toast.error(error?.message || t(messages, "common.error"));
    }
  };

  const resetPassword = async (item) => {
    if (!window.confirm(`${t(messages, "admin.users.resetPassword")} · ${item.email} ?`)) return;
    try {
      await resetUserPassword(item.id);
      toast.success(`${t(messages, "admin.users.resetPassword")} · ${item.email}`);
    } catch (error) {
      toast.error(error?.message || t(messages, "common.error"));
    }
  };

  const columns = [
    {
      key: "name",
      label: t(messages, "common.name"),
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-800">{row.name}</p>
          <p className="text-[11px] text-slate-400" dir="ltr">{row.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      label: t(messages, "admin.users.role"),
      render: (row) => (
        <span className="text-xs text-slate-600">
          {row.role === "admin" ? t(messages, "admin.roleAdmin") : t(messages, "admin.roleManager")}
        </span>
      ),
    },
    {
      key: "department",
      label: t(messages, "admin.users.department"),
      render: (row) => <span className="text-xs text-slate-600">{departmentName(row.department)}</span>,
    },
    {
      key: "status",
      label: t(messages, "common.status"),
      render: (row) => <StatusBadge status={row.active ? "active" : "inactive"} messages={messages} />,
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
            className="grid size-7 place-items-center rounded-md border border-slate-200 text-slate-500 hover:border-brand-300 hover:text-brand-800"
          >
            <Pencil aria-hidden="true" className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => resetPassword(row)}
            aria-label={t(messages, "admin.users.resetPassword")}
            title={t(messages, "admin.users.resetPassword")}
            className="grid size-7 place-items-center rounded-md border border-slate-200 text-slate-500 hover:border-amber-300 hover:text-amber-700"
          >
            <KeyRound aria-hidden="true" className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => toggleActive(row)}
            aria-label={row.active ? t(messages, "admin.users.deactivate") : t(messages, "admin.users.active")}
            title={row.active ? t(messages, "admin.users.deactivate") : t(messages, "admin.users.active")}
            className="grid size-7 place-items-center rounded-md border border-slate-200 text-slate-500 hover:border-red-300 hover:text-red-600"
          >
            <Power aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        title={t(messages, "admin.users.role")}
        subtitle={t(messages, "admin.dashboard")}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setDraft(emptyUser());
              setErrors({});
              setOpen(true);
            }}
          >
            <Plus aria-hidden="true" className="size-4" />
            {t(messages, "admin.users.newUser")}
          </Button>
        }
      />

      <DataTable columns={columns} rows={data.users} messages={messages} />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        messages={messages}
        title={draft.id ? t(messages, "common.edit") : t(messages, "admin.users.newUser")}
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
          <Field id="user-name" label={t(messages, "common.name")} required error={errors.name}>
            <input id="user-name" type="text" value={draft.name} onChange={(event) => update("name")(event.target.value)} className={inputClass(errors.name)} />
          </Field>
          <Field id="user-email" label={t(messages, "common.email")} required error={errors.email}>
            <input id="user-email" type="email" dir="ltr" value={draft.email} onChange={(event) => update("email")(event.target.value)} className={inputClass(errors.email)} />
          </Field>
          {!draft.id ? (
            <Field id="user-password" label={t(messages, "admin.password")} hint="10+">
              <input
                id="user-password"
                type="password"
                dir="ltr"
                autoComplete="new-password"
                value={draft.password}
                onChange={(event) => update("password")(event.target.value)}
                className={inputClass()}
              />
            </Field>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="user-role" label={t(messages, "admin.users.role")} required>
              <select id="user-role" value={draft.role} onChange={(event) => update("role")(event.target.value)} className={inputClass()}>
                <option value="manager">{t(messages, "admin.roleManager")}</option>
                <option value="admin">{t(messages, "admin.roleAdmin")}</option>
              </select>
            </Field>
            <Field id="user-department" label={t(messages, "admin.users.department")}>
              <select
                id="user-department"
                value={draft.department || ""}
                disabled={draft.role === "admin"}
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
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(draft.active)}
              onChange={(event) => update("active")(event.target.checked)}
              className="size-4 rounded border-slate-300"
            />
            {t(messages, "admin.users.active")}
          </label>
        </div>
      </Modal>
    </>
  );
}
