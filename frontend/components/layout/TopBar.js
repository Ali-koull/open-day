import Link from "next/link";
import { Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { localized, t } from "@/lib/i18n";

const utilityLinks = [
  { key: "resources", path: "/resources" },
  { key: "access", path: "/access" },
  { key: "faq", path: "/faq" },
];

export default function TopBar({ locale, messages, faculty }) {
  const phone = faculty?.contacts?.phone;
  const address = localized(faculty?.contacts?.address, locale);

  return (
    <div className="on-dark hidden border-b border-white/10 bg-brand-950 text-brand-100 lg:block">
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-4 px-4 text-xs sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-5">
          {phone ? (
            <a
              href={`tel:${String(phone).replace(/[^\d+]/g, "")}`}
              aria-label={t(messages, "topBar.call")}
              className="inline-flex h-10 items-center gap-1.5 font-semibold text-white transition-colors hover:text-gold-300"
            >
              <Phone aria-hidden="true" className="size-3.5 text-gold-400" />
              <span dir="ltr">{phone}</span>
            </a>
          ) : null}
          <span
            className="inline-flex items-center gap-1.5 text-brand-200"
            title={t(messages, "topBar.hoursLabel")}
          >
            <Clock aria-hidden="true" className="size-3.5 text-gold-400" />
            <span>{t(messages, "topBar.hours")}</span>
          </span>
          {address ? (
            <span className="inline-flex min-w-0 items-center gap-1.5 text-brand-200">
              <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-gold-400" />
              <span className="truncate">{address}</span>
            </span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-4">
          <nav aria-label={t(messages, "topBar.utility")}>
            <ul className="flex items-center gap-4">
              {utilityLinks.map((item) => (
                <li key={item.key}>
                  <Link
                    href={`/${locale}${item.path}`}
                    className="inline-flex h-10 items-center text-brand-200 transition-colors hover:text-white"
                  >
                    {t(messages, `nav.${item.key}`)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={`/${locale}/admin`}
                  className="inline-flex h-10 items-center gap-1.5 text-brand-200 transition-colors hover:text-white"
                >
                  <ShieldCheck aria-hidden="true" className="size-3.5" />
                  {t(messages, "nav.admin")}
                </Link>
              </li>
            </ul>
          </nav>
          <span aria-hidden="true" className="h-4 w-px bg-white/15" />
          <LanguageSwitcher
            locale={locale}
            label={t(messages, "common.language")}
            tone="dark"
            compact
          />
        </div>
      </div>
    </div>
  );
}
