"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShieldCheck } from "lucide-react";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const navItems = [
  { key: "home", path: "" },
  { key: "faculty", path: "/faculty" },
  { key: "departments", path: "/departments" },
  { key: "programs", path: "/programs" },
  { key: "orientation", path: "/orientation" },
  { key: "openDay", path: "/open-day" },
  { key: "access", path: "/access" },
  { key: "news", path: "/news" },
  { key: "faq", path: "/faq" },
  { key: "contact", path: "/contact" },
];

export default function Header({ locale, messages }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (path) => {
    const target = `/${locale}${path}`;
    if (path === "") return pathname === `/${locale}` || pathname === `/${locale}/`;
    return pathname === target || pathname.startsWith(`${target}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href={`/${locale}`}
          className="flex items-center gap-3"
          aria-label={t(messages, "meta.faculty")}
        >
          <Image
            src="/images/logo.svg"
            alt=""
            width={40}
            height={40}
            className="size-10"
            priority
          />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-extrabold tracking-tight text-brand-950 sm:text-base">
              {t(messages, "meta.faculty")}
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              {t(messages, "meta.university")}
            </span>
          </span>
        </Link>

        <nav aria-label={t(messages, "nav.mainMenu")} className="hidden items-center gap-0.5 xl:flex">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={`/${locale}${item.path}`}
              aria-current={isActive(item.path) ? "page" : undefined}
              className={cn(
                "rounded-lg px-2.5 py-2 text-[13px] font-semibold transition-colors",
                isActive(item.path)
                  ? "bg-brand-50 text-brand-800"
                  : "text-slate-600 hover:bg-slate-100 hover:text-brand-800",
              )}
            >
              {t(messages, `nav.${item.key}`)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LanguageSwitcher locale={locale} label={t(messages, "common.language")} />
          </div>
          <Link
            href={`/${locale}/admin`}
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:text-brand-800 lg:inline-flex"
          >
            <ShieldCheck aria-hidden="true" className="size-4" />
            {t(messages, "nav.admin")}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t(messages, "nav.closeMenu") : t(messages, "nav.openMenu")}
            className="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-700 xl:hidden"
          >
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-menu" className="border-t border-slate-200 bg-white xl:hidden">
          <nav aria-label={t(messages, "nav.mainMenu")} className="mx-auto max-w-7xl px-4 py-4">
            <ul className="grid gap-1 sm:grid-cols-2">
              {navItems.map((item) => (
                <li key={item.key}>
                  <Link
                    href={`/${locale}${item.path}`}
                    aria-current={isActive(item.path) ? "page" : undefined}
                    className={cn(
                      "block rounded-lg px-3 py-2.5 text-sm font-semibold",
                      isActive(item.path)
                        ? "bg-brand-50 text-brand-800"
                        : "text-slate-700 hover:bg-slate-100",
                    )}
                  >
                    {t(messages, `nav.${item.key}`)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={`/${locale}/resources`}
                  className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {t(messages, "nav.resources")}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/admin`}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <ShieldCheck aria-hidden="true" className="size-4" />
                  {t(messages, "nav.admin")}
                </Link>
              </li>
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
              <LanguageSwitcher locale={locale} label={t(messages, "common.language")} />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
