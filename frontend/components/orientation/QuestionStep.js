import { CheckCircle2, Circle } from "lucide-react";
import { localized, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function QuestionStep({ question, selected, onChange, locale, messages }) {
  const multiple = question.type === "multiple";

  return (
    <fieldset>
      <legend className="text-lg font-extrabold leading-snug text-brand-950 sm:text-xl">
        {localized(question.question, locale)}
      </legend>
      <p className="mt-1 text-sm text-slate-500">
        {multiple ? t(messages, "orientation.selectMany") : t(messages, "orientation.selectOne")}
      </p>
      <div className="mt-5 grid gap-2.5">
        {question.options.map((option) => {
          const checked = selected.includes(option.id);
          return (
            <label
              key={option.id}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition-colors",
                checked
                  ? "border-brand-500 bg-brand-50 text-brand-950"
                  : "border-slate-200 bg-white text-slate-700 hover:border-brand-300",
              )}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={question.id}
                value={option.id}
                checked={checked}
                onChange={() => onChange(option.id, multiple)}
                className="sr-only"
              />
              {checked ? (
                <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-brand-600" />
              ) : (
                <Circle aria-hidden="true" className="size-5 shrink-0 text-slate-300" />
              )}
              <span className="font-medium">{localized(option.label, locale)}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
