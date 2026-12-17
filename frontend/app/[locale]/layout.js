import { Suspense } from "react";
import { Inter, Cairo } from "next/font/google";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";
import "../globals.css";
import PublicChrome from "@/components/layout/PublicChrome";
import { getFacultyData } from "@/lib/data";
import {
  getLocaleMeta,
  getMessages,
  isValidLocale,
  localeMeta,
  locales,
  t,
} from "@/lib/i18n";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const messages = getMessages(locale);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://portal.umbb.dz";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: t(messages, "meta.defaultTitle"),
      template: `%s · ${t(messages, "meta.faculty")}`,
    },
    description: t(messages, "meta.defaultDescription"),
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(locales.map((item) => [item, `/${item}`])),
    },
    openGraph: {
      type: "website",
      siteName: t(messages, "meta.siteName"),
      title: t(messages, "meta.defaultTitle"),
      description: t(messages, "meta.defaultDescription"),
      locale,
      url: `/${locale}`,
      images: [{ url: "/images/hero.svg", width: 1600, height: 900, alt: "" }],
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const messages = getMessages(locale);
  const meta = getLocaleMeta(locale);
  const faculty = await getFacultyData(locale);

  return (
    <html
      lang={meta.htmlLang}
      dir={meta.dir}
      className={`${inter.variable} ${cairo.variable} h-full scroll-smooth`}
    >
      <body className="flex min-h-full flex-col bg-white text-slate-900">
        <a href="#main-content" className="skip-link">
          {locale === "ar" ? "انتقل إلى المحتوى" : locale === "en" ? "Skip to content" : "Aller au contenu"}
        </a>
        <Suspense fallback={<main id="main-content" className="flex-1">{children}</main>}>
          <PublicChrome locale={locale} messages={messages} faculty={faculty}>
            {children}
          </PublicChrome>
        </Suspense>
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
