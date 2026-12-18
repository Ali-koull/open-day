"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ShieldCheck, X } from "lucide-react";
import Logo from "@/components/layout/Logo";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function MobileNav({
  open,
  onClose,
  triggerRef,
  locale,
  messages,
  items,
  isActive,
}) {
  const closeRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    closeRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        triggerRef?.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, triggerRef]);

  if (!open) return null;

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-label={t(messages, "nav.closeMenu")}
        tabIndex={-1}
        onClick={() => {
          onClose();
          triggerRef?.current?.focus();
        }}
        className="fixed inset-0 z-40 cursor-default bg-brand-950/55 backdrop-blur-sm"
      />
      <div
        ref={panelRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t(messages, "nav.mainMenu")}
        className="fixed inset-y-0 end-0 z-50 flex w-[min(22rem,88vw)] flex-col border-s border-line bg-white shadow-[var(--shadow-elevated)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <Logo locale={locale} messages={messages} />
          <button
            ref={closeRef}
            type="button"
            onClick={() => {
              onClose();
              triggerRef?.current?.focus();
            }}
            aria-label={t(messages, "nav.closeMenu")}
            className="grid size-11 shrink-0 place-items-center rounded-lg border border-line text-brand-900 transition-colors hover:border-brand-300 hover:bg-ivory"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <nav
          aria-label={t(messages, "nav.mainMenu")}
          className="flex-1 overflow-y-auto px-4 py-4"
        >
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const active = isActive(item.path);
              return (
                <li key={item.key}>
                  <Link
                    href={`/${locale}${item.path}`}
                    aria-current={active ? "page" : undefined}
                    onClick={onClose}
                    className={cn(
                      "flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold transition-colors",
                      active
                        ? "bg-brand-50 text-brand-900"
                        : "text-ink hover:bg-ivory hover:text-brand-900",
                    )}
                  >
                    {t(messages, `nav.${item.key}`)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="space-y-3 border-t border-line bg-ivory px-4 py-4">
          <Link
            href={`/${locale}/admin`}
            onClick={onClose}
            className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted transition-colors hover:bg-white hover:text-brand-900"
          >
            <ShieldCheck aria-hidden="true" className="size-4" />
            {t(messages, "nav.admin")}
          </Link>
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs font-semibold text-muted">
              {t(messages, "common.language")}
            </span>
            <LanguageSwitcher
              locale={locale}
              label={t(messages, "common.language")}
              compact
              size="lg"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
