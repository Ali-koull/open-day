"use client";

import { useState } from "react";
import { Field, inputClass } from "@/components/admin/Field";
import { cn } from "@/lib/utils";

const languages = [
  { code: "fr", label: "FR" },
  { code: "ar", label: "AR" },
  { code: "en", label: "EN" },
];

export default function LocalizedField({
  id,
  label,
  value,
  onChange,
  multiline = false,
  rows = 4,
  required = false,
  hint,
  error,
}) {
  const [lang, setLang] = useState("fr");
  const current = value?.[lang] || "";

  return (
    <Field id={`${id}-${lang}`} label={label} required={required} hint={hint} error={error}>
      <div className="mb-1.5 flex gap-1">
        {languages.map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            aria-pressed={lang === item.code}
            className={cn(
              "rounded-md px-2 py-0.5 text-[11px] font-bold",
              lang === item.code ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      {multiline ? (
        <textarea
          id={`${id}-${lang}`}
          rows={rows}
          dir={lang === "ar" ? "rtl" : "ltr"}
          value={current}
          onChange={(event) => onChange({ ...value, [lang]: event.target.value })}
          className={inputClass(error)}
        />
      ) : (
        <input
          id={`${id}-${lang}`}
          type="text"
          dir={lang === "ar" ? "rtl" : "ltr"}
          value={current}
          onChange={(event) => onChange({ ...value, [lang]: event.target.value })}
          className={inputClass(error)}
        />
      )}
    </Field>
  );
}
