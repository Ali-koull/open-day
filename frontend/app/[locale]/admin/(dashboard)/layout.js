import AdminShell from "@/components/admin/AdminShell";
import { getMessages } from "@/lib/i18n";

export default async function DashboardLayout({ children, params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return (
    <AdminShell locale={locale} messages={messages}>
      {children}
    </AdminShell>
  );
}
