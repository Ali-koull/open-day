"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export default function Tabs({ tabs, initialId, className, panelClassName }) {
  const baseId = useId();
  const [activeId, setActiveId] = useState(initialId || tabs[0]?.id);
  const active = tabs.find((tab) => tab.id === activeId) || tabs[0];

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label="Sections"
        className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface-muted p-1"
      >
        {tabs.map((tab) => {
          const selected = tab.id === active?.id;
          return (
            <button
              key={tab.id}
              id={`${baseId}-tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                "min-h-11 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                selected
                  ? "bg-white text-brand-900 shadow-sm"
                  : "text-muted hover:text-brand-900",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div
        id={`${baseId}-panel-${active?.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active?.id}`}
        className={cn("mt-5", panelClassName)}
      >
        {active?.content}
      </div>
    </div>
  );
}
