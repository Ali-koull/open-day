import { Suspense } from "react";
import { getMessages } from "@/lib/i18n";
import EventsView from "./view";

export const instant = false;

export default async function AdminEventsPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-surface" />}>
      <EventsView locale={locale} messages={messages} />
    </Suspense>
  );
}
