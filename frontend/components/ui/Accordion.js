"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Accordion({ items, defaultOpenId = null }) {
  const [openId, setOpenId] = useState(defaultOpenId);

  return (
    <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-card)]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
                aria-controls={`panel-${item.id}`}
                className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-start font-serif text-base font-bold text-brand-950 transition-colors hover:bg-ivory"
              >
                <span>{item.question}</span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "size-5 shrink-0 text-gold-700 transition-transform rtl:rotate-180",
                    isOpen && "rotate-180",
                  )}
                />
              </button>
            </h3>
            <div
              id={`panel-${item.id}`}
              role="region"
              hidden={!isOpen}
              className="border-t border-line/60 bg-ivory/60 px-5 py-4 text-sm leading-relaxed text-muted"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
