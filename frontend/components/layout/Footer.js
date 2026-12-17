"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { t } from "@/lib/i18n";
import { localized } from "@/lib/i18n";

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

const socialIcons = { facebook: FacebookIcon, linkedin: LinkedinIcon, youtube: YoutubeIcon };

export default function Footer({ locale, messages, faculty }) {
  const [year, setYear] = useState(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setYear(new Date().getFullYear());
  }, []);

  const displayYear = year || 2026;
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
    <footer className="mt-auto border-t border-brand-900/10 bg-brand-950 text-brand-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <p className="text-lg font-extrabold text-white">{t(messages, "meta.faculty")}</p>
          <p className="mt-1 text-sm text-brand-200">{t(messages, "meta.university")}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-200/90">
            {t(messages, "footer.about")}
          </p>
          <div className="mt-5 flex gap-2">
            {faculty.social.map((item) => {
              const Icon = socialIcons[item.icon] || Facebook;
              return (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="grid size-9 place-items-center rounded-lg bg-white/10 text-brand-100 transition-colors hover:bg-white/20"
                >
                  <Icon aria-hidden="true" className="size-4" />
                </a>
              );
            })}
          </div>
        </div>

        <nav aria-label={t(messages, "footer.quickLinks")}>
          <p className="text-sm font-bold uppercase tracking-wider text-white">
            {t(messages, "footer.quickLinks")}
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {quickLinks.map((item) => (
              <li key={item.key}>
                <Link
                  href={`/${locale}${item.path}`}
                  className="text-brand-200 transition-colors hover:text-white"
                >
                  {t(messages, `nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t(messages, "footer.practical")}>
          <p className="text-sm font-bold uppercase tracking-wider text-white">
            {t(messages, "footer.practical")}
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {practicalLinks.map((item) => (
              <li key={item.key}>
                <Link
                  href={`/${locale}${item.path}`}
                  className="text-brand-200 transition-colors hover:text-white"
                >
                  {t(messages, `nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-white">
            {t(messages, "common.contacts")}
          </p>
          <ul className="mt-4 space-y-3 text-sm text-brand-200">
            <li className="flex items-start gap-2.5">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{localized(faculty.contacts.address, locale)}</span>
            </li>
            <li>
              <a href={`mailto:${faculty.contacts.email}`} className="flex items-center gap-2.5 hover:text-white">
                <Mail aria-hidden="true" className="size-4 shrink-0" />
                <span dir="ltr">{faculty.contacts.email}</span>
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone aria-hidden="true" className="size-4 shrink-0" />
              <span dir="ltr">{faculty.contacts.phone}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-brand-300 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {displayYear} {t(messages, "meta.faculty")}. {t(messages, "footer.rights")}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href={`/${locale}/legal`} className="hover:text-white">
              {t(messages, "footer.legal")}
            </Link>
            <Link href={`/${locale}/accessibility`} className="hover:text-white">
              {t(messages, "footer.accessibility")}
            </Link>
            <Link href={`/${locale}/privacy`} className="hover:text-white">
              {t(messages, "footer.privacy")}
            </Link>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5">
              {t(messages, "footer.noCookies")}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
