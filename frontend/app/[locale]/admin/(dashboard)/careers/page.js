import { getMessages } from "@/lib/i18n";
import CareersView from "./view";

export const instant = false;

export default async function AdminCareersPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return <CareersView locale={locale} messages={messages} />;
}
