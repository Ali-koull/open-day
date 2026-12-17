import AdminOnly from "@/components/admin/AdminOnly";
import { getMessages } from "@/lib/i18n";
import UsersView from "./view";

export const instant = false;

export default async function AdminUsersPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return (
    <AdminOnly locale={locale} messages={messages}>
      <UsersView locale={locale} messages={messages} />
    </AdminOnly>
  );
}
