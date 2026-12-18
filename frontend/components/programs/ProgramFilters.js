"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import ProgramCard from "@/components/programs/ProgramCard";
import CompareBar from "@/components/programs/CompareBar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { useDebounce } from "@/hooks/useDebounce";
import { localized, t } from "@/lib/i18n";

const PAGE_SIZE = 12;

const controlClass =
  "min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted/70 transition-colors hover:border-brand-300 focus-visible:border-brand-400";

const labelClass =
  "mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700 rtl:tracking-normal rtl:normal-case";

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
      <div className="rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:p-6">
        <div className="grid gap-3 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <label htmlFor="program-search" className={labelClass}>
              {t(messages, "common.search")}
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
              />
              <input
                id="program-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t(messages, "programs.searchPlaceholder")}
                className={`${controlClass} ps-9`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="program-department" className={labelClass}>
              {t(messages, "common.department")}
            </label>
            <select
              id="program-department"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className={controlClass}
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
            <label htmlFor="program-level" className={labelClass}>
              {t(messages, "common.level")}
            </label>
            <select
              id="program-level"
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              className={controlClass}
            >
              <option value="">{t(messages, "common.allLevels")}</option>
              <option value="licence">{t(messages, "programs.levelLicence")}</option>
              <option value="master">{t(messages, "programs.levelMaster")}</option>
              <option value="other">{t(messages, "programs.levelOther")}</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-muted">
            <SlidersHorizontal aria-hidden="true" className="size-4 text-gold-700" />
            {t(messages, "common.resultsCount", { count: filtered.length })}
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-gold-700 transition-colors hover:bg-ivory hover:text-brand-950"
            >
              <X aria-hidden="true" className="size-3.5" />
              {t(messages, "common.reset")}
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-8">
        {paged.length === 0 ? (
          <EmptyState
            icon={Filter}
            title={t(messages, "common.noResults")}
            description={t(messages, "common.noResultsText")}
            action={
              hasFilters ? (
                <Button type="button" variant="secondary" onClick={reset}>
                  {t(messages, "common.reset")}
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {paged.map((program) => (
                <li key={program.slug} className="h-full">
                  <ProgramCard
                    program={program}
                    department={departmentMap.get(program.department)}
                    locale={locale}
                    messages={messages}
                  />
                </li>
              ))}
            </ul>
            <div className="mt-10">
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
