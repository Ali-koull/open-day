import { getMessages } from "@/lib/i18n";
import DashboardView from "./view";

export const instant = false;

export default async function AdminDashboardPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return <DashboardView locale={locale} messages={messages} />;
}
