"use client";

import { ShieldAlert } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { t } from "@/lib/i18n";

export default function AdminOnly({ locale, messages, children }) {
  const { ready, user, isAdmin } = useAdmin();

  if (!ready) return <div className="h-64 animate-pulse rounded-2xl bg-surface-muted" />;
  if (!user) return null;

  if (!isAdmin) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title={t(messages, "admin.noPermission")}
        description={t(messages, "admin.roleManager")}
        action={
          <Button href={`/${locale}/admin`}>
            {t(messages, "admin.dashboard")}
          </Button>
        }
      />
    );
  }

  return children;
}
