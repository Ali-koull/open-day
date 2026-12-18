"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, Menu, X } from "lucide-react";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import Logo from "@/components/layout/Logo";
import MobileNav from "@/components/layout/MobileNav";
import TopBar from "@/components/layout/TopBar";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const primaryNav = [
  { key: "home", path: "" },
  { key: "faculty", path: "/faculty" },
  { key: "departments", path: "/departments" },
  { key: "programs", path: "/programs" },
  { key: "orientation", path: "/orientation" },
  { key: "openDay", path: "/open-day" },
  { key: "news", path: "/news" },
];

const secondaryNav = [
  { key: "resources", path: "/resources" },
  { key: "access", path: "/access" },
  { key: "faq", path: "/faq" },
];

const mobileNav = [
  ...primaryNav,
  ...secondaryNav,
  { key: "contact", path: "/contact" },
];

export default function Header({ locale, messages, faculty }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const closeNav = useCallback(() => setOpen(false), []);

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

  const isActive = useCallback(
    (path) => {
      const target = `/${locale}${path}`;
      if (path === "") {
        return pathname === `/${locale}` || pathname === `/${locale}/`;
      }
      return pathname === target || pathname.startsWith(`${target}/`);
    },
    [locale, pathname],
  );

  return (
    <header className="sticky top-0 z-40">
      <TopBar locale={locale} messages={messages} faculty={faculty} />

      <div className="border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Logo
            locale={locale}
            messages={messages}
            priority
            className="min-w-0"
          />

          <nav
            aria-label={t(messages, "nav.mainMenu")}
            className="hidden items-center gap-0.5 xl:flex"
          >
            {primaryNav.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.key}
                  href={`/${locale}${item.path}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex h-11 items-center rounded-lg px-2.5 text-[13px] font-semibold transition-colors",
                    active
                      ? "text-brand-900"
                      : "text-muted hover:bg-brand-50 hover:text-brand-900",
                  )}
                >
                  {t(messages, `nav.${item.key}`)}
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2.5 bottom-1.5 h-0.5 rounded-full bg-gold-500"
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden md:block">
              <LanguageSwitcher
                locale={locale}
                label={t(messages, "common.language")}
                compact
              />
            </div>

            <Link
              href={`/${locale}/contact`}
              className="focus-on-gold hidden min-h-11 items-center gap-2 rounded-lg bg-gold-500 px-4 text-sm font-bold text-brand-950 shadow-sm transition-colors hover:bg-gold-400 md:inline-flex"
            >
              <Mail aria-hidden="true" className="size-4" />
              <span>{t(messages, "topBar.contactCta")}</span>
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={
                open
                  ? t(messages, "nav.closeMenu")
                  : t(messages, "nav.openMenu")
              }
              className="grid size-11 place-items-center rounded-lg border border-line text-brand-900 transition-colors hover:border-brand-300 hover:bg-ivory xl:hidden"
            >
              {open ? (
                <X aria-hidden="true" className="size-5" />
              ) : (
                <Menu aria-hidden="true" className="size-5" />
              )}
            </button>
          </div>
        </div>

        <MobileNav
          open={open}
          onClose={closeNav}
          triggerRef={menuButtonRef}
          locale={locale}
          messages={messages}
          items={mobileNav}
          isActive={isActive}
        />
      </div>
    </header>
  );
}
