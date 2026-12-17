"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import ProgramCard from "@/components/programs/ProgramCard";
import CompareBar from "@/components/programs/CompareBar";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { useDebounce } from "@/hooks/useDebounce";
import { localized, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;

export default function ProgramCatalogue({ programs, departments, locale, messages }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [department, setDepartment] = useState(searchParams.get("department") || "");
  const [level, setLevel] = useState(searchParams.get("level") || "");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    const params = new URLSearchParams();
    if (department) params.set("department", department);
    if (level) params.set("level", level);
    if (debouncedQuery) params.set("q", debouncedQuery);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    router.replace(`/${locale}/programs${qs ? `?${qs}` : ""}`, { scroll: false });
  }, [department, level, debouncedQuery, page, locale, router]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [department, level, debouncedQuery]);

  const departmentMap = useMemo(
    () => new Map(departments.map((item) => [item.slug, item])),
    [departments],
  );

  const filtered = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();
    return programs
      .filter((program) => program.status === "published")
      .filter((program) => (department ? program.department === department : true))
      .filter((program) => (level ? program.level === level : true))
      .filter((program) => {
        if (!needle) return true;
        const haystack = [
          localized(program.title, locale),
          localized(program.objectives, locale),
          localized(program.skills, locale),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(needle);
      })
      .sort((a, b) => localized(a.title, locale).localeCompare(localized(b.title, locale)));
  }, [programs, department, level, debouncedQuery, locale]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const hasFilters = Boolean(query || department || level);

  const reset = () => {
    setQuery("");
    setDepartment("");
    setLevel("");
    setPage(1);
  };

  return (
    <div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <label htmlFor="program-search" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              {t(messages, "common.search")}
            </label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                id="program-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t(messages, "programs.searchPlaceholder")}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pe-3 ps-9 text-sm text-slate-800 placeholder:text-slate-400"
              />
            </div>
          </div>
          <div>
            <label htmlFor="program-department" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              {t(messages, "common.department")}
            </label>
            <select
              id="program-department"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800"
            >
              <option value="">{t(messages, "common.allDepartments")}</option>
              {departments.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {localized(item.name, locale)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="program-level" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              {t(messages, "common.level")}
            </label>
            <select
              id="program-level"
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800"
            >
              <option value="">{t(messages, "common.allLevels")}</option>
              <option value="licence">{t(messages, "programs.levelLicence")}</option>
              <option value="master">{t(messages, "programs.levelMaster")}</option>
              <option value="other">{t(messages, "programs.levelOther")}</option>
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            {t(messages, "common.resultsCount", { count: filtered.length })}
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
            >
              <X aria-hidden="true" className="size-3.5" />
              {t(messages, "common.reset")}
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-6">
        {paged.length === 0 ? (
          <EmptyState
            icon={Filter}
            title={t(messages, "common.noResults")}
            description={t(messages, "common.noResultsText")}
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
                >
                  {t(messages, "common.reset")}
                </button>
              ) : null
            }
          />
        ) : (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {paged.map((program) => (
                <li key={program.slug} className={cn("h-full")}>
                  <ProgramCard
                    program={program}
                    department={departmentMap.get(program.department)}
                    locale={locale}
                    messages={messages}
                  />
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Pagination
                page={safePage}
                totalPages={totalPages}
                onChange={setPage}
                labels={{
                  previous: t(messages, "common.previous"),
                  next: t(messages, "common.nextPage"),
                }}
              />
            </div>
          </>
        )}
      </div>

      <CompareBar programs={programs} locale={locale} messages={messages} />
    </div>
  );
}
