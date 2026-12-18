"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Scale, X } from "lucide-react";
import Button from "@/components/ui/Button";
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
          <Button href={`/${locale}/programs`}>
            {t(messages, "compare.goToCatalogue")}
          </Button>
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
            <p className="mt-1.5 text-[11px] text-muted">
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
  const headCellClass =
    "sticky start-0 z-10 w-44 border-b border-line bg-ivory p-4 text-start text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700 rtl:tracking-normal rtl:normal-case";

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <caption className="sr-only">{t(messages, "compare.title")}</caption>
        <thead>
          <tr>
            <th scope="col" className={headCellClass}>
              {t(messages, "compare.criteria")}
            </th>
            {programs.map((program) => {
              const department = departmentMap.get(program.department);
              return (
                <th
                  key={program.slug}
                  scope="col"
                  className="min-w-[220px] border-b border-line bg-surface p-4 text-start align-top"
                  style={{ borderTop: `3px solid ${department?.accentColor || "var(--color-brand-900)"}` }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/${locale}/programs/${program.slug}`}
                      className="font-serif text-base font-bold leading-snug text-brand-950 transition-colors hover:text-gold-700"
                    >
                      {localized(program.title, locale)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemove(program.slug)}
                      aria-label={t(messages, "compare.removeProgram")}
                      className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                  {program.sourceUrl ? (
                    <a
                      href={program.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex min-h-11 items-center gap-1 text-[11px] font-bold text-gold-700 transition-colors hover:text-brand-950"
                    >
                      <ExternalLink aria-hidden="true" className="size-3.5" />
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
            <tr key={row.key} className={rowIndex % 2 ? "bg-ivory/60" : "bg-surface"}>
              <th
                scope="row"
                className="sticky start-0 z-10 border-b border-line/70 bg-inherit p-4 text-start text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700 rtl:tracking-normal rtl:normal-case"
              >
                {row.label}
              </th>
              {programs.map((program) => (
                <td key={program.slug} className="border-b border-line/70 p-4 align-top leading-relaxed text-muted">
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
