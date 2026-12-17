import { getMessages } from "@/lib/i18n";
import MessagesView from "./view";

export const instant = false;

export default async function AdminMessagesPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return <MessagesView locale={locale} messages={messages} />;
}
