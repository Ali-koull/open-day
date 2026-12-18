"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn, pageRange } from "@/lib/utils";

export default function Pagination({ page, totalPages, onChange, labels = {} }) {
  if (totalPages <= 1) return null;
  const pages = pageRange(page, totalPages);
  const navLabel = labels.nav || "Pagination";

  return (
    <nav aria-label={navLabel} className="flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label={labels.previous || "Previous"}
        className="grid size-11 place-items-center rounded-lg border border-line bg-white text-muted transition-colors hover:border-brand-300 hover:text-brand-900 disabled:opacity-40"
      >
        <ChevronLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
      </button>
      {pages[0] > 1 ? (
        <>
          <PageButton page={1} current={page} onChange={onChange} />
          {pages[0] > 2 ? <span className="px-1 text-muted">…</span> : null}
        </>
      ) : null}
      {pages.map((item) => (
        <PageButton key={item} page={item} current={page} onChange={onChange} />
      ))}
      {pages[pages.length - 1] < totalPages ? (
        <>
          {pages[pages.length - 1] < totalPages - 1 ? (
            <span className="px-1 text-muted">…</span>
          ) : null}
          <PageButton page={totalPages} current={page} onChange={onChange} />
        </>
      ) : null}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label={labels.next || "Next"}
        className="grid size-11 place-items-center rounded-lg border border-line bg-white text-muted transition-colors hover:border-brand-300 hover:text-brand-900 disabled:opacity-40"
      >
        <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
      </button>
    </nav>
  );
}

function PageButton({ page, current, onChange }) {
  const active = page === current;
  return (
    <button
      type="button"
      onClick={() => onChange(page)}
      aria-current={active ? "page" : undefined}
      className={cn(
        "grid size-11 place-items-center rounded-lg border text-sm font-semibold transition-colors",
        active
          ? "border-brand-900 bg-brand-900 text-white"
          : "border-line bg-white text-muted hover:border-brand-300 hover:text-brand-900",
      )}
    >
      {page}
    </button>
  );
}
