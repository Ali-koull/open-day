import { getMessages } from "@/lib/i18n";
import FaqsView from "./view";

export const instant = false;

export default async function AdminFaqsPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return <FaqsView locale={locale} messages={messages} />;
}
