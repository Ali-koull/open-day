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
      <div className="mb-2 flex gap-1.5">
        {languages.map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            aria-pressed={lang === item.code}
            className={cn(
              "min-h-11 rounded-lg border px-3 text-xs font-bold transition-colors",
              lang === item.code
                ? "focus-on-gold border-gold-500 bg-gold-500 text-brand-950"
                : "border-line bg-surface text-muted hover:border-gold-400 hover:text-brand-950",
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
