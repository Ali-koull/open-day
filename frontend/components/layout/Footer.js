"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Logo from "@/components/layout/Logo";
import { localized, t } from "@/lib/i18n";

function FacebookIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0 0 22 12z" />
    </svg>
  );
}

function LinkedinIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.64h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.5 4.78 5.76V21h-4v-5.66c0-1.35-.03-3.09-1.9-3.09-1.9 0-2.19 1.46-2.19 2.99V21H9z" />
    </svg>
  );
}

function YoutubeIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M23.5 6.8a3 3 0 0 0-2.1-2.1C19.5 4.2 12 4.2 12 4.2s-7.5 0-9.4.5A3 3 0 0 0 .5 6.8C0 8.7 0 12 0 12s0 3.3.5 5.2a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.2.5-5.2s0-3.3-.5-5.2zM9.6 15.6V8.4L15.8 12z" />
    </svg>
  );
}

const socialIcons = {
  facebook: FacebookIcon,
  linkedin: LinkedinIcon,
  youtube: YoutubeIcon,
};

export default function Footer({ locale, messages, faculty }) {
  const [year, setYear] = useState(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setYear(new Date().getFullYear());
  }, []);

  const displayYear = year || 2026;
  const contacts = faculty?.contacts || {};
  const social = faculty?.social || [];
  const address = localized(contacts.address, locale);
  const hours = localized(faculty?.access?.hours, locale);

  const quickLinks = [
    { key: "faculty", path: "/faculty" },
    { key: "departments", path: "/departments" },
    { key: "programs", path: "/programs" },
    { key: "openDay", path: "/open-day" },
    { key: "news", path: "/news" },
  ];
  const practicalLinks = [
    { key: "orientation", path: "/orientation" },
    { key: "access", path: "/access" },
    { key: "faq", path: "/faq" },
    { key: "resources", path: "/resources" },
    { key: "contact", path: "/contact" },
  ];

  return (
    <footer className="on-dark mt-auto bg-brand-950 text-brand-100">
      <div aria-hidden="true" className="h-1 bg-gradient-to-r from-gold-700 via-gold-500 to-gold-300" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.35fr_0.9fr_1fr_1.25fr] lg:px-8">
        <div>
          <Logo locale={locale} messages={messages} tone="onDark" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-brand-200">
            {t(messages, "footer.about")}
          </p>
          {social.length ? (
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
                {t(messages, "footer.follow")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {social.map((item) => {
                  const Icon = socialIcons[item.icon] || FacebookIcon;
                  return (
                    <a
                      key={`${item.label}-${item.url}`}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      className="grid size-11 place-items-center rounded-lg border border-white/10 bg-white/5 text-brand-100 transition-colors hover:border-gold-400 hover:bg-gold-500 hover:text-brand-950"
                    >
                      <Icon aria-hidden="true" className="size-4" />
                    </a>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        <nav aria-label={t(messages, "footer.quickLinks")}>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
            {t(messages, "footer.quickLinks")}
          </p>
          <ul className="mt-3">
            {quickLinks.map((item) => (
              <li key={item.key}>
                <Link
                  href={`/${locale}${item.path}`}
                  className="inline-flex min-h-11 items-center text-sm text-brand-200 transition-colors hover:text-white"
                >
                  {t(messages, `nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t(messages, "footer.practical")}>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
            {t(messages, "footer.practical")}
          </p>
          <ul className="mt-3">
            {practicalLinks.map((item) => (
              <li key={item.key}>
                <Link
                  href={`/${locale}${item.path}`}
                  className="inline-flex min-h-11 items-center text-sm text-brand-200 transition-colors hover:text-white"
                >
                  {t(messages, `nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
            {t(messages, "common.contacts")}
          </p>
          <ul className="mt-3 space-y-1 text-sm text-brand-200">
            {address ? (
              <li className="flex items-start gap-2.5 py-2">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-400" />
                <span className="leading-relaxed">{address}</span>
              </li>
            ) : null}
            {contacts.phone ? (
              <li>
                <a
                  href={`tel:${String(contacts.phone).replace(/[^\d+]/g, "")}`}
                  className="inline-flex min-h-11 items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone aria-hidden="true" className="size-4 shrink-0 text-gold-400" />
                  <span dir="ltr">{contacts.phone}</span>
                </a>
              </li>
            ) : null}
            {contacts.email ? (
              <li>
                <a
                  href={`mailto:${contacts.email}`}
                  className="inline-flex min-h-11 items-center gap-2.5 break-all transition-colors hover:text-white"
                >
                  <Mail aria-hidden="true" className="size-4 shrink-0 text-gold-400" />
                  <span dir="ltr">{contacts.email}</span>
                </a>
              </li>
            ) : null}
            <li className="flex items-start gap-2.5 py-2">
              <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-400" />
              <span className="leading-relaxed">
                {hours || t(messages, "topBar.hours")}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 text-xs text-brand-300 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {displayYear} {t(messages, "meta.faculty")}. {t(messages, "footer.rights")}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link
              href={`/${locale}/legal`}
              className="inline-flex min-h-11 items-center transition-colors hover:text-white"
            >
              {t(messages, "footer.legal")}
            </Link>
            <Link
              href={`/${locale}/accessibility`}
              className="inline-flex min-h-11 items-center transition-colors hover:text-white"
            >
              {t(messages, "footer.accessibility")}
            </Link>
            <Link
              href={`/${locale}/privacy`}
              className="inline-flex min-h-11 items-center transition-colors hover:text-white"
            >
              {t(messages, "footer.privacy")}
            </Link>
            <span className="inline-flex min-h-11 items-center rounded-full border border-white/10 bg-white/5 px-3">
              {t(messages, "footer.noCookies")}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
