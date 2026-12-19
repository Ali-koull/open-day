"use client";

import { apiErrorMessage } from "@/lib/errors";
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

  if (!ready || !data || !user) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;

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
      toast.error(apiErrorMessage(messages, error));
    }
  };

  const act = async (status, label) => {
    if (!selected) return;
    try {
      await updateMessage(selected.id, status);
      setSelected({ ...selected, status });
      toast.success(label);
    } catch (error) {
      toast.error(apiErrorMessage(messages, error));
    }
  };

  return (
    <>
      <AdminPageHeader
        title={t(messages, "admin.messages.title")}
        subtitle={t(messages, "admin.messages.subtitle", { count: scoped.length })}
        actions={<Badge tone={unread ? "brand" : "neutral"}>{t(messages, "admin.messages.unread", { count: unread })}</Badge>}
      />

      <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label={t(messages, "common.filters")}>
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            aria-pressed={filter === item}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-3 py-1 text-xs font-semibold",
              filter === item
                ? "focus-on-gold border-gold-500 bg-gold-500 text-brand-950"
                : "border-line bg-surface text-muted hover:border-gold-400",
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
                  "flex w-full flex-col gap-2 rounded-2xl border bg-surface p-4 text-start transition-colors hover:border-gold-400 sm:flex-row sm:items-center sm:justify-between",
                  message.status === "new" ? "border-gold-300 bg-gold-50/40" : "border-line",
                )}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-ivory",
                      message.status === "new" ? "border-gold-200 bg-gold-50 text-gold-700" : "bg-surface-muted text-muted",
                    )}
                  >
                    <Mail aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {message.name || t(messages, "common.notAvailable")}
                      {message.email ? (
                        <span className="ms-2 text-[11px] font-normal text-muted/75" dir="ltr">
                          {message.email}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted">{message.message}</p>
                    <p className="mt-1 text-[11px] text-muted/75">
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
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink transition-colors hover:border-gold-400"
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
          <div className="space-y-3 text-sm leading-relaxed text-ink">
            <p className="whitespace-pre-line rounded-xl bg-ivory p-4">{selected.message}</p>
            <p className="text-[11px] text-muted/75">
              {t(messages, "admin.messages.received")} {formatDate(selected.receivedAt, locale)}
            </p>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
