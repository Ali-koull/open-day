import AdminOnly from "@/components/admin/AdminOnly";
import { getMessages } from "@/lib/i18n";
import AuditView from "./view";

export const instant = false;

export default async function AdminAuditPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return (
    <AdminOnly locale={locale} messages={messages}>
      <AuditView locale={locale} messages={messages} />
    </AdminOnly>
  );
}
