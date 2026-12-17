"use client";

import { Archive, Check, RotateCcw, Send, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { useAdmin } from "@/components/admin/AdminProvider";
import { t } from "@/lib/i18n";

const buttonClass =
  "grid size-7 place-items-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:border-brand-300 hover:text-brand-800";

export default function StatusActions({ collection, record, messages }) {
  const { isAdmin, user, setStatus } = useAdmin();
  if (!record || !user) return null;

  const change = async (status, key) => {
    if (status === "archived" && !window.confirm(t(messages, "admin.archiveConfirmText"))) return;
    try {
      await setStatus(collection, record.id, status);
      toast.success(t(messages, key));
    } catch (error) {
      toast.error(error?.message || t(messages, "common.error"));
    }
  };

  return (
    <div className="flex items-center gap-1">
      {record.status === "draft" ? (
        <button
          type="button"
          title={t(messages, "admin.submitForReview")}
          aria-label={t(messages, "admin.submitForReview")}
          onClick={() => change("pending_review", "admin.submitForReview")}
          className={buttonClass}
        >
          <Send aria-hidden="true" className="size-3.5" />
        </button>
      ) : null}
      {record.status === "pending_review" && isAdmin ? (
        <>
          <button
            type="button"
            title={t(messages, "admin.approve")}
            aria-label={t(messages, "admin.approve")}
            onClick={() => change("published", "admin.approve")}
            className={`${buttonClass} hover:border-emerald-300 hover:text-emerald-700`}
          >
            <Check aria-hidden="true" className="size-3.5" />
          </button>
          <button
            type="button"
            title={t(messages, "admin.reject")}
            aria-label={t(messages, "admin.reject")}
            onClick={() => change("draft", "admin.reject")}
            className={`${buttonClass} hover:border-amber-300 hover:text-amber-700`}
          >
            <Undo2 aria-hidden="true" className="size-3.5" />
          </button>
        </>
      ) : null}
      {record.status === "published" && isAdmin ? (
        <button
          type="button"
          title={t(messages, "common.archive")}
          aria-label={t(messages, "common.archive")}
          onClick={() => change("archived", "common.archive")}
          className={`${buttonClass} hover:border-red-300 hover:text-red-600`}
        >
          <Archive aria-hidden="true" className="size-3.5" />
        </button>
      ) : null}
      {record.status === "archived" && isAdmin ? (
        <button
          type="button"
          title={t(messages, "common.publish")}
          aria-label={t(messages, "common.publish")}
          onClick={() => change("published", "common.publish")}
          className={`${buttonClass} hover:border-emerald-300 hover:text-emerald-700`}
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
