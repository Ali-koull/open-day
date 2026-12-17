import { getMessages } from "@/lib/i18n";
import DepartmentsView from "./view";

export const instant = false;

export default async function AdminDepartmentsPage({ params }) {
  const { locale } = await params;
  const messages = getMessages(locale);
  return <DepartmentsView locale={locale} messages={messages} />;
}
