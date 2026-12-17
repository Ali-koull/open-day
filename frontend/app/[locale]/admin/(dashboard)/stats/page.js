import AdminOnly from "@/components/admin/AdminOnly";
import { getMessages } from "@/lib/i18n";
import StatsView from "./view";

export const instant = false;

export default async function AdminStatsPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return (
    <AdminOnly locale={locale} messages={messages}>
      <StatsView locale={locale} messages={messages} />
    </AdminOnly>
  );
}
