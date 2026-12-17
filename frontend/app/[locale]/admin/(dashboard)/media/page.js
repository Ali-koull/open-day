import { getMessages } from "@/lib/i18n";
import MediaView from "./view";

export const instant = false;

export default async function AdminMediaPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return <MediaView locale={locale} messages={messages} />;
}
