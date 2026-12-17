import { getMessages } from "@/lib/i18n";
import ProfileView from "./view";

export const instant = false;

export default async function AdminProfilePage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return <ProfileView locale={locale} messages={messages} />;
}
