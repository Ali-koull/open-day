import { getMessages } from "@/lib/i18n";
import AdminOnly from "@/components/admin/AdminOnly";
import FacultyView from "./view";

export const instant = false;

export default async function AdminFacultyPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return (
    <AdminOnly locale={locale} messages={messages}>
      <FacultyView locale={locale} messages={messages} />
    </AdminOnly>
  );
}
