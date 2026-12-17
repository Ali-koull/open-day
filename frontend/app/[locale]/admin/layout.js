import { AdminProvider } from "@/components/admin/AdminProvider";
import { getMessages } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return {
    title: messages.admin.title,
    robots: { index: false, follow: false },
  };
}

export default function AdminLayout({ children }) {
  return <AdminProvider>{children}</AdminProvider>;
}
