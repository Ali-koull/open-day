"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function DataTable({
  columns,
  rows,
  messages,
  emptyTitle,
  emptyText,
  pageSizeOptions = [5, 10, 20],
  defaultPageSize = 10,
  toolbar,
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) => {
      const haystack = Object.values(row)
        .map((value) => (value && typeof value === "object" ? Object.values(value).join(" ") : String(value ?? "")))
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [rows, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const from = filtered.length ? (currentPage - 1) * pageSize + 1 : 0;
  const to = Math.min(currentPage * pageSize, filtered.length);

  return (
    <div className="rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]">
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">{t(messages, "common.search")}</span>
          <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted/75" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder={t(messages, "admin.searchPlaceholder")}
            className="min-h-11 w-full rounded-xl border border-line bg-surface py-2 ps-9 pe-3 text-sm text-ink transition-colors placeholder:text-muted/75 hover:border-gold-400"
          />
        </label>
        {toolbar}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-line bg-ivory text-start">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "px-4 py-2.5 text-start text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700 rtl:tracking-normal rtl:normal-case",
                    column.className,
                  )}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center">
                  <p className="font-serif text-base font-bold text-brand-950">
                    {emptyTitle || t(messages, "admin.table.empty")}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {emptyText || t(messages, "admin.table.emptyText")}
                  </p>
                </td>
              </tr>
            ) : (
              filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((row) => (
                <tr key={row.id} className="border-b border-line/70 last:border-0 hover:bg-ivory/70">
                  {columns.map((column) => (
                    <td key={column.key} className={cn("px-4 py-3 align-middle text-ink", column.cellClassName)}>
                      {column.render ? column.render(row) : String(row[column.key] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-line p-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          {t(messages, "admin.table.showing")
            .replace("{from}", String(filtered.length ? from : 0))
            .replace("{to}", String(to))
            .replace("{total}", String(filtered.length))}
        </p>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5">
            <span>{t(messages, "admin.table.rowsPerPage")}</span>
            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              className="min-h-11 rounded-lg border border-line bg-surface px-2 text-xs text-ink"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              disabled={currentPage <= 1}
              className="grid size-11 place-items-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-gold-400 disabled:opacity-40"
              aria-label={t(messages, "common.previous")}
            >
              <ChevronLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
            </button>
            <span className="px-1">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
              disabled={currentPage >= totalPages}
              className="grid size-11 place-items-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-gold-400 disabled:opacity-40"
              aria-label={t(messages, "common.nextPage")}
            >
              <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
