import { getMessages } from "@/lib/i18n";
import ProgramEditor from "../ProgramEditor";

export const instant = false;

export default async function EditProgramPage({ params }) {
  const { locale, id } = await params;
  const messages = getMessages(locale);
  return <ProgramEditor locale={locale} messages={messages} programId={id} />;
}
