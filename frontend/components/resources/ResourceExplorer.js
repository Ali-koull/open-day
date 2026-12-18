"use client";

import { useMemo, useState } from "react";
import { Download, ExternalLink, FileVideo, GalleryVerticalEnd, Link2, FileText } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import Badge from "@/components/ui/Badge";
import { localized, t } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

const typeIcons = {
  pdf: FileText,
  video: FileVideo,
  link: Link2,
  gallery: GalleryVerticalEnd,
};

const typeTone = { pdf: "danger", video: "brand", link: "neutral", gallery: "success" };

const controlClass =
  "min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink transition-colors hover:border-gold-400";

const labelClass =
  "mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-gold-700 rtl:tracking-normal rtl:normal-case";

export default function ResourceExplorer({ resources, departments, locale, messages }) {
  const [department, setDepartment] = useState("");
  const [type, setType] = useState("");

  const departmentMap = useMemo(
    () => new Map(departments.map((item) => [item.slug, item])),
    [departments],
  );

  const filtered = useMemo(
    () =>
      resources
        .filter((resource) => resource.status === "published")
        .filter((resource) => (department ? resource.department === department : true))
        .filter((resource) => (type ? resource.type === type : true))
        .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""))),
    [resources, department, type],
  );

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-card)] sm:flex-row sm:p-5">
        <div className="flex-1">
          <label htmlFor="resource-department" className={labelClass}>
            {t(messages, "common.department")}
          </label>
          <select
            id="resource-department"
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
        <div className="flex-1">
          <label htmlFor="resource-type" className={labelClass}>
            {t(messages, "common.type")}
          </label>
          <select
            id="resource-type"
            value={type}
            onChange={(event) => setType(event.target.value)}
            className={controlClass}
          >
            <option value="">{t(messages, "common.allTypes")}</option>
            <option value="pdf">{t(messages, "resources.typePdf")}</option>
            <option value="video">{t(messages, "resources.typeVideo")}</option>
            <option value="link">{t(messages, "resources.typeLink")}</option>
            <option value="gallery">{t(messages, "resources.typeGallery")}</option>
          </select>
        </div>
      </div>

      <div className="mt-5">
        {filtered.length === 0 ? (
          <EmptyState title={t(messages, "resources.noResources")} description={t(messages, "common.noResultsText")} />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {filtered.map((resource) => {
              const Icon = typeIcons[resource.type] || FileText;
              const dept = resource.department ? departmentMap.get(resource.department) : null;
              const isExternal = /^https?:/i.test(resource.url);
              return (
                <li
                  key={resource.id}
                  className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-10 place-items-center rounded-xl border border-line bg-ivory text-gold-700">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <Badge tone={typeTone[resource.type] || "neutral"}>
                      {t(messages, `resources.type${resource.type[0].toUpperCase()}${resource.type.slice(1)}`)}
                    </Badge>
                  </div>
                  <h3 className="mt-3 font-serif text-base font-bold leading-snug text-brand-950">
                    {localized(resource.title, locale)}
                  </h3>
                  {dept ? (
                    <p className="mt-1 text-xs font-semibold" style={{ color: dept.accentColor }}>
                      {localized(dept.name, locale)}
                    </p>
                  ) : null}
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-muted">
                    {t(messages, "resources.usageRights")} : {localized(resource.usageRights, locale)}
                  </p>
                  {resource.updatedAt ? (
                    <p className="mt-2 text-[11px] text-muted">
                      {t(messages, "resources.updatedOn")} {formatDate(resource.updatedAt, locale)}
                    </p>
                  ) : null}
                  <a
                    href={resource.url}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-gold-700 transition-colors hover:text-brand-950"
                  >
                    {resource.type === "pdf" ? (
                      <Download aria-hidden="true" className="size-4" />
                    ) : (
                      <ExternalLink aria-hidden="true" className="size-4" />
                    )}
                    {resource.type === "pdf" ? t(messages, "common.download") : t(messages, "resources.openResource")}
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
