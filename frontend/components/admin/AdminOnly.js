"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import EmptyState from "@/components/ui/EmptyState";
import { t } from "@/lib/i18n";

export default function AdminOnly({ locale, messages, children }) {
  const { ready, user, isAdmin } = useAdmin();

  if (!ready) return <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />;
  if (!user) return null;

  if (!isAdmin) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title={t(messages, "admin.noPermission")}
        description={t(messages, "admin.roleManager")}
        action={
          <Link
            href={`/${locale}/admin`}
            className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
          >
            {t(messages, "admin.dashboard")}
          </Link>
        }
      />
    );
  }

  return children;
}
