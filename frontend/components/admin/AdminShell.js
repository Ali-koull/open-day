"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  FolderOpen,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  MessageCircleQuestion,
  Menu,
  Newspaper,
  QrCode,
  ScrollText,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { useAdmin } from "@/components/admin/AdminProvider";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { localized, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function AdminShell({ locale, messages, children }) {
  const { ready, user, data, logout, isAdmin } = useAdmin();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (ready && !user) {
      router.replace(`/${locale}/admin/login`);
    }
  }, [ready, user, router, locale]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  if (!ready) {
    return <div className="min-h-screen bg-ivory" />;
  }
  if (!user || !data) return null;

  const unread = data.messages.filter(
    (message) =>
      message.status === "new" &&
      (!user.department || !message.department || message.department === user.department),
  ).length;

  const groups = [
    {
      label: t(messages, "admin.dashboard"),
      items: [{ key: "dashboard", label: t(messages, "admin.dashboard"), icon: LayoutDashboard, href: `/${locale}/admin` }],
    },
    {
      label: t(messages, "admin.content"),
      items: [
        ...(isAdmin
          ? [{ key: "faculty", label: t(messages, "admin.faculty"), icon: Building2, href: `/${locale}/admin/faculty` }]
          : []),
        { key: "departments", label: t(messages, "admin.departments"), icon: Layers, href: `/${locale}/admin/departments` },
        { key: "programs", label: t(messages, "admin.programs"), icon: GraduationCap, href: `/${locale}/admin/programs` },
        { key: "careers", label: t(messages, "admin.careers"), icon: Briefcase, href: `/${locale}/admin/careers` },
        { key: "events", label: t(messages, "admin.events"), icon: CalendarDays, href: `/${locale}/admin/events` },
        { key: "resources", label: t(messages, "admin.resources"), icon: FolderOpen, href: `/${locale}/admin/resources` },
        { key: "media", label: t(messages, "admin.media"), icon: ImageIcon, href: `/${locale}/admin/media` },
        { key: "faqs", label: t(messages, "admin.faqs"), icon: MessageCircleQuestion, href: `/${locale}/admin/faqs` },
        { key: "news", label: t(messages, "admin.news"), icon: Newspaper, href: `/${locale}/admin/news` },
        { key: "orientation", label: t(messages, "admin.orientation"), icon: ClipboardList, href: `/${locale}/admin/orientation` },
      ],
    },
    {
      label: t(messages, "admin.messages.title"),
      items: [
        { key: "messages", label: t(messages, "admin.messages.title"), icon: Mail, href: `/${locale}/admin/messages`, badge: unread },
        { key: "stats", label: t(messages, "admin.stats.visits"), icon: BarChart3, href: `/${locale}/admin/stats` },
        { key: "qr", label: t(messages, "admin.qr.title"), icon: QrCode, href: `/${locale}/admin/qr` },
      ],
    },
    {
      label: t(messages, "admin.configuration"),
      items: [
        ...(isAdmin
          ? [
              { key: "users", label: t(messages, "admin.users.title"), icon: Users, href: `/${locale}/admin/users` },
              { key: "audit", label: t(messages, "admin.audit.title"), icon: ScrollText, href: `/${locale}/admin/audit` },
            ]
          : []),
        { key: "profile", label: t(messages, "admin.profile.title"), icon: UserCircle, href: `/${locale}/admin/profile` },
      ],
    },
  ];

  const departmentName = user.department
    ? (() => {
        const found = data.departments.find((item) => item.slug === user.department);
        return found ? localized(found.name, locale) : user.department;
      })()
    : "";

  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-screen bg-ivory lg:flex">
      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-40 flex w-72 flex-col border-e border-line bg-surface transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full lg:rtl:translate-x-0",
        )}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-4">
          <Link href={`/${locale}/admin`} className="flex min-h-11 items-center gap-2.5">
            <span className="grid size-11 place-items-center rounded-xl bg-brand-950 font-serif text-sm font-bold text-gold-300">
              OD
            </span>
            <span>
              <span className="block font-serif text-base font-bold text-brand-950">{t(messages, "admin.title")}</span>
              <span className="block text-[11px] text-muted">UMBB · {t(messages, "meta.faculty")}</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t(messages, "common.close")}
            className="grid size-11 place-items-center rounded-lg text-muted transition-colors hover:bg-ivory hover:text-ink lg:hidden"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <nav aria-label={t(messages, "admin.title")} className="flex-1 overflow-y-auto px-3 py-4">
          {groups.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-gold-700 rtl:tracking-normal rtl:normal-case">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        isActive(item.href)
                          ? "bg-gold-50 font-semibold text-brand-950"
                          : "text-muted hover:bg-ivory hover:text-brand-950",
                      )}
                    >
                      <item.icon aria-hidden="true" className="size-4 shrink-0" />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge ? (
                        <span className="rounded-full bg-brand-900 px-1.5 text-[10px] font-bold leading-5 text-white">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="space-y-1.5 border-t border-line p-3">
          <div className="rounded-xl border border-line bg-ivory px-3 py-2">
            <p className="truncate text-xs font-bold text-ink">{user.name}</p>
            <p className="truncate text-[11px] text-muted">
              {isAdmin ? t(messages, "admin.roleAdmin") : t(messages, "admin.roleManager")}
              {departmentName ? ` · ${departmentName}` : ""}
            </p>
          </div>
          <div className="flex min-h-11 items-center justify-between gap-2 px-2.5">
            <span className="text-xs font-semibold text-muted">
              {t(messages, "common.language")}
            </span>
            <LanguageSwitcher locale={locale} label={t(messages, "common.language")} compact />
          </div>
          <Link
            href={`/${locale}`}
            className="flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-muted transition-colors hover:bg-ivory hover:text-brand-950"
          >
            <ExternalLink aria-hidden="true" className="size-3.5" />
            {t(messages, "admin.backToSite")}
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push(`/${locale}/admin/login`);
            }}
            className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
          >
            <LogOut aria-hidden="true" className="size-3.5 rtl:rotate-180" />
            {t(messages, "admin.logout")}
          </button>
        </div>
      </aside>

      {open ? (
        <button
          type="button"
          aria-label={t(messages, "common.close")}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-brand-950/50 lg:hidden"
        />
      ) : null}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-surface/95 px-4 py-2 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t(messages, "common.menu")}
            className="grid size-11 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-gold-400 hover:text-brand-950"
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>
          <span className="font-serif text-base font-bold text-brand-950">{t(messages, "admin.title")}</span>
        </header>
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
