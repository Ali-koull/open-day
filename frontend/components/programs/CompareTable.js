"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Scale, X } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import { useCompareSelection } from "@/hooks/useCompareSelection";
import { localized, t } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

export default function CompareTable({ programs, departments, locale, messages }) {
  const router = useRouter();
  const { remove } = useCompareSelection();

  const handleRemove = (slug) => {
    remove(slug);
    const remaining = programs.filter((program) => program.slug !== slug).map((program) => program.slug);
    router.replace(
      `/${locale}/compare${remaining.length ? `?slugs=${remaining.join(",")}` : ""}`,
      { scroll: false },
    );
  };

  if (!programs.length) {
    return (
      <EmptyState
        icon={Scale}
        title={t(messages, "compare.emptyTitle")}
        description={t(messages, "compare.emptyText")}
        action={
          <Link
            href={`/${locale}/programs`}
            className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
          >
            {t(messages, "compare.goToCatalogue")}
          </Link>
        }
      />
    );
  }

  const departmentMap = new Map(departments.map((item) => [item.slug, item]));
  const rows = [
    {
      key: "department",
      label: t(messages, "common.department"),
      render: (program) => {
        const department = departmentMap.get(program.department);
        return department ? (
          <span className="font-semibold" style={{ color: department.accentColor }}>
            {localized(department.name, locale)}
          </span>
        ) : "—";
      },
    },
    {
      key: "level",
      label: t(messages, "common.level"),
      render: (program) =>
        t(
          messages,
          `programs.level${program.level === "licence" ? "Licence" : program.level === "master" ? "Master" : "Other"}`,
        ),
    },
    {
      key: "duration",
      label: t(messages, "common.duration"),
      render: (program) => localized(program.duration, locale) || "—",
    },
    {
      key: "objectives",
      label: t(messages, "programs.objectives"),
      render: (program) => localized(program.objectives, locale) || "—",
    },
    {
      key: "skills",
      label: t(messages, "programs.skills"),
      render: (program) => localized(program.skills, locale) || "—",
    },
    {
      key: "access",
      label: t(messages, "programs.accessConditions"),
      render: (program) => (
        <div>
          <p>{localized(program.accessConditions, locale) || "—"}</p>
          {program.accessUpdated ? (
            <p className="mt-1.5 text-[11px] text-slate-400">
              {t(messages, "common.lastUpdated")}: {formatDate(program.accessUpdated, locale)}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "careers",
      label: t(messages, "programs.careers"),
      render: (program) => localized(program.careers, locale) || "—",
    },
    {
      key: "further",
      label: t(messages, "programs.furtherStudies"),
      render: (program) => localized(program.furtherStudies, locale) || "—",
    },
  ];

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <caption className="sr-only">{t(messages, "compare.title")}</caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky start-0 z-10 w-44 border-b border-slate-200 bg-slate-50 p-4 text-start text-xs font-bold uppercase tracking-wide text-slate-500"
            >
              {t(messages, "compare.criteria")}
            </th>
            {programs.map((program) => {
              const department = departmentMap.get(program.department);
              return (
                <th
                  key={program.slug}
                  scope="col"
                  className="min-w-[220px] border-b border-slate-200 bg-white p-4 text-start align-top"
                  style={{ borderTop: `3px solid ${department?.accentColor || "#2551eb"}` }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/${locale}/programs/${program.slug}`}
                      className="font-bold text-brand-950 hover:text-brand-700"
                    >
                      {localized(program.title, locale)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemove(program.slug)}
                      aria-label={t(messages, "compare.removeProgram")}
                      className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                  {program.sourceUrl ? (
                    <a
                      href={program.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:underline"
                    >
                      <ExternalLink aria-hidden="true" className="size-3" />
                      {t(messages, "common.source")}
                    </a>
                  ) : null}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={row.key} className={rowIndex % 2 ? "bg-slate-50/60" : "bg-white"}>
              <th
                scope="row"
                className="sticky start-0 z-10 border-b border-slate-100 bg-inherit p-4 text-start text-xs font-bold uppercase tracking-wide text-slate-500"
              >
                {row.label}
              </th>
              {programs.map((program) => (
                <td key={program.slug} className="border-b border-slate-100 p-4 align-top leading-relaxed text-slate-600">
                  {row.render(program)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
