import { Suspense } from "react";
import { IBM_Plex_Sans_Arabic, Inter, Source_Serif_4 } from "next/font/google";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";
import "../globals.css";
import PublicChrome from "@/components/layout/PublicChrome";
import { getFacultyData } from "@/lib/data";
import {
  getLocaleMeta,
  getMessages,
  isValidLocale,
  locales,
  t,
} from "@/lib/i18n";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-source-serif",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

const openGraphLocales = { fr: "fr_FR", ar: "ar_AR", en: "en_US" };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const messages = getMessages(locale);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://portal.umbb.dz";
  const title = t(messages, "meta.defaultTitle");
  const description = t(messages, "meta.defaultDescription");

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s · ${t(messages, "meta.faculty")}`,
    },
    description,
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(locales.map((item) => [item, `/${item}`])),
    },
    openGraph: {
      type: "website",
      siteName: t(messages, "meta.siteName"),
      title,
      description,
      locale: openGraphLocales[locale] || "fr_FR",
      url: `/${locale}`,
      images: [
        {
          url: "/brand/og-fs.jpg",
          width: 1200,
          height: 630,
          alt: t(messages, "meta.faculty"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/brand/og-fs.jpg"],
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
      className={`${inter.variable} ${sourceSerif.variable} ${plexArabic.variable} h-full scroll-smooth`}
    >
      <body className="flex min-h-full flex-col bg-ivory text-ink antialiased">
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
