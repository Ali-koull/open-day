"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BackToTop from "@/components/layout/BackToTop";
import PageViewTracker from "@/components/PageViewTracker";
import { t } from "@/lib/i18n";

export default function PublicChrome({ locale, messages, faculty, children }) {
  const pathname = usePathname();
  const isAdmin = /^\/(fr|ar|en)\/admin(\/|$)/.test(pathname || "");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <Header locale={locale} messages={messages} faculty={faculty} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer locale={locale} messages={messages} faculty={faculty} />
      <PageViewTracker />
      <BackToTop label={t(messages, "common.backToTop")} />
    </>
  );
}
