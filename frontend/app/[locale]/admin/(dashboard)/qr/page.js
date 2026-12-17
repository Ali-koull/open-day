import { getMessages } from "@/lib/i18n";
import QrView from "./view";

export const instant = false;

export default async function AdminQrPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return <QrView locale={locale} messages={messages} />;
}
