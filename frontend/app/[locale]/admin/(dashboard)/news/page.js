import { getMessages } from "@/lib/i18n";
import NewsView from "./view";

export const instant = false;

export default async function AdminNewsPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return <NewsView locale={locale} messages={messages} />;
}
