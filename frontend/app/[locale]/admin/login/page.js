import LoginForm from "@/components/admin/LoginForm";
import { getMessages } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return { title: messages.admin.loginTitle, robots: { index: false, follow: false } };
}

export default async function AdminLoginPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return <LoginForm locale={locale} messages={messages} />;
}
