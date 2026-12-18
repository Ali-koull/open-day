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
              "inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              category === item
                ? "focus-on-gold border-gold-500 bg-gold-500 text-brand-950"
                : "border-line bg-surface text-muted hover:border-gold-400 hover:text-brand-950",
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
