"use client";

import { useMemo, useState } from "react";
import { CheckCheck, Mail, MailOpen } from "lucide-react";
import { toast } from "sonner";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Modal from "@/components/admin/Modal";
import StatusBadge from "@/components/admin/StatusBadge";
import { useAdmin } from "@/components/admin/AdminProvider";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { localized, t } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const filters = ["all", "new", "read", "answered"];

export default function MessagesView({ locale, messages }) {
  const { ready, data, user, isAdmin, updateMessage } = useAdmin();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);

  if (!ready || !data || !user) return <div className="h-64 animate-pulse rounded-2xl bg-white" />;

  const scoped = data.messages.filter(
    (message) => isAdmin || !message.department || message.department === user.department,
  );
  const rows = scoped
    .filter((message) => (filter === "all" ? true : message.status === filter))
    .slice()
    .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));

  const unread = scoped.filter((message) => message.status === "new").length;

  const departmentName = (slug) => {
    if (!slug) return "—";
    const found = data.departments.find((item) => item.slug === slug);
    return found ? localized(found.name, locale) : slug;
  };

  const openMessage = async (message) => {
    setSelected(message);
    if (message.status !== "new") return;
    try {
      await updateMessage(message.id, "read");
    } catch (error) {
      toast.error(error?.message || t(messages, "common.error"));
    }
  };

  const act = async (status, label) => {
    if (!selected) return;
    try {
      await updateMessage(selected.id, status);
      setSelected({ ...selected, status });
      toast.success(label);
    } catch (error) {
      toast.error(error?.message || t(messages, "common.error"));
    }
  };

  return (
    <>
      <AdminPageHeader
        title={t(messages, "admin.messages.new")}
        subtitle={`${scoped.length} ${t(messages, "admin.messages.from").toLowerCase()}`}
        actions={<Badge tone={unread ? "brand" : "neutral"}>{unread} {t(messages, "admin.messages.new").toLowerCase()}</Badge>}
      />

      <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label={t(messages, "common.filters")}>
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            aria-pressed={filter === item}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold",
              filter === item
                ? "border-brand-700 bg-brand-700 text-white"
                : "border-slate-300 bg-white text-slate-600 hover:border-brand-300",
            )}
          >
            {item === "all" ? t(messages, "common.all") : t(messages, `admin.messages.${item}`)}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState title={t(messages, "admin.messages.empty")} description={t(messages, "admin.messages.emptyText")} />
      ) : (
        <ul className="space-y-2">
          {rows.map((message) => (
            <li key={message.id}>
              <button
                type="button"
                onClick={() => openMessage(message)}
                className={cn(
                  "flex w-full flex-col gap-2 rounded-2xl border bg-white p-4 text-start transition-colors hover:border-brand-300 sm:flex-row sm:items-center sm:justify-between",
                  message.status === "new" ? "border-brand-200" : "border-slate-200",
                )}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg",
                      message.status === "new" ? "bg-brand-50 text-brand-700" : "bg-slate-100 text-slate-500",
                    )}
                  >
                    <Mail aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {message.name || t(messages, "common.notAvailable")}
                      {message.email ? (
                        <span className="ms-2 text-[11px] font-normal text-slate-400" dir="ltr">
                          {message.email}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{message.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {departmentName(message.department)} · {formatDate(message.receivedAt, locale)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <StatusBadge status={message.status} messages={messages} />
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        messages={messages}
        title={selected?.name || t(messages, "common.notAvailable")}
        description={selected ? `${departmentName(selected.department)} · ${formatDate(selected.receivedAt, locale)}` : ""}
        footer={
          selected ? (
            <>
              {selected.email ? (
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(t(messages, "admin.title"))}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:border-brand-300"
                >
                  <MailOpen aria-hidden="true" className="size-4" />
                  {selected.email}
                </a>
              ) : null}
              {selected.status !== "answered" ? (
                <Button size="sm" onClick={() => act("answered", t(messages, "admin.messages.markAnswered"))}>
                  <CheckCheck aria-hidden="true" className="size-4" />
                  {t(messages, "admin.messages.markAnswered")}
                </Button>
              ) : null}
              {selected.status === "new" ? (
                <Button variant="outline" size="sm" onClick={() => act("read", t(messages, "admin.messages.markRead"))}>
                  {t(messages, "admin.messages.markRead")}
                </Button>
              ) : null}
            </>
          ) : null
        }
      >
        {selected ? (
          <div className="space-y-3 text-sm leading-relaxed text-slate-700">
            <p className="whitespace-pre-line rounded-xl bg-slate-50 p-4">{selected.message}</p>
            <p className="text-[11px] text-slate-400">
              {t(messages, "admin.messages.received")} {formatDate(selected.receivedAt, locale)}
            </p>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
