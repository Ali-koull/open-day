"use client";

import { useMemo, useState } from "react";
import Accordion from "@/components/ui/Accordion";
import EmptyState from "@/components/ui/EmptyState";
import { localized, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const categories = ["all", "newStudents", "parents", "orientation", "practical"];

export default function FaqExplorer({ faqs, locale, messages }) {
  const [category, setCategory] = useState("all");

  const filtered = useMemo(
    () =>
      faqs
        .filter((faq) => faq.status === "published")
        .filter((faq) => (category === "all" ? true : faq.category === category))
        .sort((a, b) => a.order - b.order)
        .map((faq) => ({
          id: faq.id,
          question: localized(faq.question, locale),
          answer: localized(faq.answer, locale),
        })),
    [faqs, category, locale],
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t(messages, "common.filters")}>
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
              category === item
                ? "border-brand-700 bg-brand-700 text-white"
                : "border-slate-300 bg-white text-slate-600 hover:border-brand-400 hover:text-brand-800",
            )}
          >
            {t(messages, `faq.categories.${item}`)}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {filtered.length ? (
          <Accordion items={filtered} defaultOpenId={filtered[0].id} />
        ) : (
          <EmptyState title={t(messages, "common.noResults")} description={t(messages, "common.noResultsText")} />
        )}
      </div>
    </div>
  );
}
