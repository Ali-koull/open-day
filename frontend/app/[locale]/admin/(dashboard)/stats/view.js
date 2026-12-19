"use client";

import { useMemo, useState } from "react";
import { Download, QrCode, Smartphone, Sparkles, TrendingUp } from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { statistics } from "@/lib/mock-data";
import Button from "@/components/ui/Button";
import { localized, t } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";
import { useAdmin } from "@/components/admin/AdminProvider";
import { cn } from "@/lib/utils";

const ranges = [
  { key: "last7", days: 7 },
  { key: "last30", days: 30 },
  { key: "last90", days: 90 },
];

export default function StatsView({ locale, messages }) {
  const { data } = useAdmin();
  const [range, setRange] = useState("last7");
  const numberLocale = locale === "ar" ? "ar-DZ" : locale === "en" ? "en-GB" : "fr-FR";

  const active = ranges.find((item) => item.key === range) || ranges[0];
  const daily = useMemo(() => {
    const slice = statistics.daily.slice(-Math.min(active.days, statistics.daily.length));
    return slice;
  }, [active]);

  const maxVisits = Math.max(...daily.map((item) => item.visits), 1);
  const departmentName = (slug) => {
    const found = data?.departments?.find((item) => item.slug === slug);
    return found ? localized(found.name, locale) : slug;
  };

  const exportCsv = () => {
    const header = ["date", "visits", "orientation", "scans"];
    const lines = daily.map((item) => [item.date, item.visits, item.orientation, item.scans].join(","));
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "statistiques-portail.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const devices = {
    desktop: 0,
    mobile: 0,
    tablet: 0,
    ...(statistics.totals?.devices || {}),
  };
  const deviceItems = [
    { key: "desktop", label: t(messages, "admin.stats.desktop"), value: devices.desktop, color: "bg-brand-900" },
    { key: "mobile", label: t(messages, "admin.stats.mobile"), value: devices.mobile, color: "bg-gold-500" },
    { key: "tablet", label: t(messages, "admin.stats.tablet"), value: devices.tablet, color: "bg-brand-300" },
  ];
  const topPageMax = Math.max(...statistics.topPages.map((page) => page.visits), 1);
  const perDepartmentMax = Math.max(...statistics.perDepartment.map((entry) => entry.visits), 1);

  return (
    <>
      <AdminPageHeader
        title={t(messages, "admin.stats.visits")}
        subtitle={t(messages, "admin.dashboard")}
        actions={
          <>
            <div className="inline-flex overflow-hidden rounded-lg border border-line bg-surface">
              {ranges.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setRange(item.key)}
                  aria-pressed={range === item.key}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
                    range === item.key
                      ? "focus-on-gold bg-gold-500 text-brand-950"
                      : "text-muted hover:bg-ivory hover:text-brand-950",
                  )}
                >
                  {t(messages, `admin.stats.${item.key}`)}
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <Download aria-hidden="true" className="size-4" />
              {t(messages, "admin.stats.export")}
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={TrendingUp}
          label={t(messages, "admin.stats.visits")}
          value={statistics.totals.visits.toLocaleString(numberLocale)}
          hint={statistics.totals.visitsChange ? `+${statistics.totals.visitsChange}%` : undefined}
        />
        <StatCard icon={Sparkles} label={t(messages, "admin.stats.orientationCompletions")} value={statistics.totals.orientation.toLocaleString(numberLocale)} />
        <StatCard icon={QrCode} label={t(messages, "admin.stats.qrScans")} value={statistics.totals.qrScans.toLocaleString(numberLocale)} />
        <StatCard icon={Smartphone} label={t(messages, "admin.stats.mobile")} value={`${devices.mobile}%`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.stats.visitsPerDay")}</h2>
          {daily.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{t(messages, "common.empty")}</p>
          ) : (
            <div className="mt-5 flex h-56 items-end gap-2" role="img" aria-label={t(messages, "admin.stats.visitsPerDay")}>
              {daily.map((item) => (
                <div key={item.date} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-muted">{item.visits}</span>
                  <div
                    className="w-full rounded-t-md bg-gold-500/80 transition-all"
                    style={{ height: `${Math.max(6, (item.visits / maxVisits) * 100)}%` }}
                    title={`${item.date}: ${item.visits}`}
                  />
                  <span className="text-[10px] text-muted/75" dir="ltr">
                    {formatDate(item.date, locale).slice(0, 6)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.stats.devices")}</h2>
          <div className="mt-4 flex h-3 overflow-hidden rounded-full">
            {deviceItems.map((item) => (
              <div key={item.key} className={item.color} style={{ width: `${item.value}%` }} title={`${item.label}: ${item.value}%`} />
            ))}
          </div>
          <ul className="mt-4 space-y-2">
            {deviceItems.map((item) => (
              <li key={item.key} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-muted">
                  <span className={cn("size-2.5 rounded-full", item.color)} />
                  {item.label}
                </span>
                <span className="font-semibold text-ink">{item.value}%</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.stats.topPages")}</h2>
          {statistics.topPages.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{t(messages, "common.empty")}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {statistics.topPages.map((page) => (
                <li key={page.path}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-muted" dir="ltr">{page.path}</span>
                    <span className="font-semibold text-ink">{page.visits}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-surface-muted">
                    <div className="h-full rounded-full bg-gold-500" style={{ width: `${(page.visits / topPageMax) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-sm font-extrabold text-brand-950">{t(messages, "admin.stats.perDepartment")}</h2>
          {statistics.perDepartment.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{t(messages, "common.empty")}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {statistics.perDepartment.map((item) => (
                <li key={item.department}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink">{departmentName(item.department)}</span>
                    <span className="font-semibold text-ink">{item.visits}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(item.visits / perDepartmentMax) * 100}%`,
                        backgroundColor: data?.departments?.find((dept) => dept.slug === item.department)?.accentColor || "#1d4ed8",
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <span className="grid size-11 place-items-center rounded-xl border border-gold-200 bg-gold-50 text-gold-700">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <p className="mt-3 text-2xl font-extrabold text-brand-950">{value}</p>
      <p className="text-xs text-muted">{label}</p>
      {hint ? <p className="mt-1 text-[11px] font-semibold text-gold-700">{hint}</p> : null}
    </div>
  );
}
