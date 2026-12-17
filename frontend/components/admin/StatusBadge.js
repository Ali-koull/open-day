"use client";

import Badge from "@/components/ui/Badge";
import { t } from "@/lib/i18n";

const tones = {
  draft: "neutral",
  pending_review: "warning",
  published: "success",
  archived: "danger",
  new: "brand",
  read: "neutral",
  answered: "success",
  active: "success",
  inactive: "neutral",
};

const labels = {
  draft: "common.draft",
  pending_review: "common.pendingReview",
  published: "common.published",
  archived: "common.archived",
  new: "admin.messages.new",
  read: "admin.messages.read",
  answered: "admin.messages.answered",
  active: "admin.users.active",
  inactive: "admin.users.inactive",
};

export default function StatusBadge({ status, messages, label }) {
  return (
    <Badge tone={tones[status] || "neutral"}>
      {label || t(messages, labels[status] || "common.status")}
    </Badge>
  );
}
