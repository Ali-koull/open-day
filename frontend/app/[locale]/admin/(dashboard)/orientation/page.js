import { getMessages } from "@/lib/i18n";
import OrientationView from "./view";

export const instant = false;

export default async function AdminOrientationPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return <OrientationView locale={locale} messages={messages} />;
}
