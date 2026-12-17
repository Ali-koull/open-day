import HeroBanner from "@/components/home/HeroBanner";
import FacultyHub from "@/components/home/FacultyHub";
import QuickAccess from "@/components/home/QuickAccess";
import InstitutionalZone from "@/components/home/InstitutionalZone";
import NewsHighlights from "@/components/home/NewsHighlights";
import QrBlock from "@/components/home/QrBlock";
import {
  getDepartmentsData,
  getEventsData,
  getFacultyData,
  getNewsData,
} from "@/lib/data";
import { getMessages, t } from "@/lib/i18n";

export default async function HomePage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const [faculty, departments, events, news] = await Promise.all([
    getFacultyData(locale),
    getDepartmentsData(locale),
    getEventsData(locale),
    getNewsData(locale),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return (
    <>
      <HeroBanner faculty={faculty} locale={locale} messages={messages} />
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6 sm:py-20 lg:space-y-24 lg:px-8">
        <FacultyHub departments={departments} locale={locale} messages={messages} />
        <QuickAccess locale={locale} messages={messages} />
        <InstitutionalZone faculty={faculty} locale={locale} messages={messages} />
        <NewsHighlights
          events={events}
          news={news}
          departments={departments}
          locale={locale}
          messages={messages}
        />
        <QrBlock
          url={`${siteUrl}/${locale}`}
          locale={locale}
          messages={messages}
          title={t(messages, "home.qrTitle")}
          text={t(messages, "home.qrText")}
          cta={t(messages, "home.qrCta")}
        />
      </div>
    </>
  );
}
