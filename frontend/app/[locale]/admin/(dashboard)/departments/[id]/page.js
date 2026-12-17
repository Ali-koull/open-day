import { getMessages } from "@/lib/i18n";
import DepartmentEditor from "./DepartmentEditor";

export const instant = false;

export default async function AdminDepartmentPage({ params }) {
  const { locale, id } = await params;
  const messages = getMessages(locale);
  return <DepartmentEditor locale={locale} messages={messages} departmentId={id} />;
}
