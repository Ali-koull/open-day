const StatDaily = require("../models/StatDaily");
const Department = require("../models/Department");
const Program = require("../models/Program");
const { toCsv } = require("../utils/csv");

const EXACT_PATHS = new Set([
  "/",
  "/faculty",
  "/departments",
  "/programs",
  "/programs/compare",
  "/careers",
  "/events",
  "/resources",
  "/faq",
  "/news",
  "/orientation",
  "/orientation/results",
  "/compare",
  "/open-day",
  "/access",
  "/legal",
  "/privacy",
  "/accessibility",
  "/contact",
  "/qr",
  "/uploads",
]);

const DYNAMIC_PATTERNS = [
  /^\/departments\/[a-z0-9-]+$/,
  /^\/programs\/[a-z0-9-]+$/,
  /^\/news\/[a-z0-9-]+$/,
  /^\/events\/[a-f\d]{24}$/i,
];

function normalizePath(rawPath) {
  if (!rawPath || typeof rawPath !== "string") return null;
  let value = rawPath.trim().split("?")[0].split("#")[0];
  if (/^https?:\/\//i.test(value)) {
    try {
      value = new URL(value).pathname;
    } catch {
      return null;
    }
  }
  if (!value.startsWith("/")) value = `/${value}`;
  value = value.replace(/^\/(fr|ar|en)(?=\/|$)/, "") || "/";
  if (value.length > 1) value = value.replace(/\/+$/, "");
  if (value.length > 200 || value.includes("..")) return null;
  if (EXACT_PATHS.has(value)) return value;
  if (DYNAMIC_PATTERNS.some((pattern) => pattern.test(value))) return value;
  return null;
}

function statsDate(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function startOfUtcDay(date = new Date()) {
  return statsDate(date);
}

async function increment(metric, { path = "/", locale = "fr", device = "other" }, count = 1) {
  if (!metric) return;
  await StatDaily.updateOne(
    { date: startOfUtcDay(), metric, path, locale, device },
    { $inc: { count }, $setOnInsert: { date: startOfUtcDay(), metric, path, locale, device } },
    { upsert: true }
  );
}

async function recordPageView({ path, locale = "fr", device = "other" }) {
  const normalized = normalizePath(path);
  if (!normalized) return { recorded: false, reason: "path_not_allowed" };
  await increment("pageview", { path: normalized, locale, device });
  return { recorded: true };
}

async function recordQrScan() {
  await increment("qr_scan", { path: "/qr", locale: "fr", device: "other" });
}

async function recordOrientationCompletion(locale = "fr") {
  await increment("orientation_completed", { path: "/orientation", locale, device: "other" });
}

async function recordDownload(path = "/uploads", locale = "fr", device = "other") {
  await increment("download", { path, locale, device });
}

function range(query = {}) {
  const toDate = query.to ? new Date(query.to) : new Date();
  const fromDate = query.from ? new Date(query.from) : new Date(toDate.getTime() - 29 * 24 * 60 * 60 * 1000);
  return { from: statsDate(fromDate), to: statsDate(toDate), fromDate, toDate };
}

function matchRange(from, to) {
  return { date: { $gte: from, $lte: to } };
}

async function overview(query = {}) {
  const { from, to } = range(query);
  const rows = await StatDaily.aggregate([
    { $match: matchRange(from, to) },
    { $group: { _id: "$metric", count: { $sum: "$count" } } },
  ]);
  const totals = { pageview: 0, orientation_completed: 0, qr_scan: 0, download: 0 };
  for (const row of rows) totals[row._id] = row.count;
  return {
    from,
    to,
    visits: totals.pageview,
    orientationCompletions: totals.orientation_completed,
    qrScans: totals.qr_scan,
    downloads: totals.download,
    totals,
  };
}

function weekStart(dateString) {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  const day = date.getUTCDay();
  const diff = (day + 6) % 7;
  date.setUTCDate(date.getUTCDate() - diff);
  return statsDate(date);
}

async function timeseries(query = {}) {
  const { from, to } = range(query);
  const metric = query.metric || "pageview";
  const interval = query.interval || "day";
  const rows = await StatDaily.aggregate([
    { $match: { metric, ...matchRange(from, to) } },
    { $group: { _id: "$date", count: { $sum: "$count" } } },
    { $sort: { _id: 1 } },
  ]);
  const points = rows.map((row) => ({
    date: interval === "week" ? weekStart(row._id) : row._id,
    count: row.count,
  }));
  if (interval === "week") {
    const merged = new Map();
    for (const point of points) merged.set(point.date, (merged.get(point.date) || 0) + point.count);
    return { from, to, metric, interval, points: [...merged.entries()].map(([date, count]) => ({ date, count })) };
  }
  return { from, to, metric, interval, points };
}

async function pages(query = {}) {
  const { from, to } = range(query);
  const limit = query.limit || 10;
  const rows = await StatDaily.aggregate([
    { $match: { metric: "pageview", ...matchRange(from, to) } },
    { $group: { _id: "$path", count: { $sum: "$count" } } },
    { $sort: { count: -1 } },
    { $limit: limit },
  ]);
  return { from, to, items: rows.map((row) => ({ path: row._id, count: row.count })) };
}

function departmentFromPath(path, programs) {
  const departmentMatch = /^\/departments\/([a-z0-9-]+)$/.exec(path);
  if (departmentMatch) return departmentMatch[1];
  const programMatch = /^\/programs\/([a-z0-9-]+)$/.exec(path);
  if (programMatch) return programs.get(programMatch[1]) || null;
  return null;
}

async function breakdown(query = {}) {
  const { from, to } = range(query);
  const by = query.by || "device";
  if (by === "device" || by === "locale") {
    const rows = await StatDaily.aggregate([
      { $match: { metric: "pageview", ...matchRange(from, to) } },
      { $group: { _id: `$${by}`, count: { $sum: "$count" } } },
      { $sort: { count: -1 } },
    ]);
    return { from, to, by, items: rows.map((row) => ({ key: row._id, count: row.count })) };
  }

  const rows = await StatDaily.aggregate([
    { $match: { metric: "pageview", ...matchRange(from, to) } },
    { $group: { _id: "$path", count: { $sum: "$count" } } },
  ]);
  const programs = await Program.find({ slug: { $in: rows.map((row) => /^\/programs\/(.+)$/.exec(row._id)?.[1]).filter(Boolean) } })
    .select("slug department")
    .populate("department", "slug")
    .lean();
  const programMap = new Map(programs.map((program) => [program.slug, program.department?.slug || null]));
  const totals = new Map();
  for (const row of rows) {
    const slug = departmentFromPath(row._id, programMap);
    if (!slug) continue;
    totals.set(slug, (totals.get(slug) || 0) + row.count);
  }
  const departments = await Department.find({ slug: { $in: [...totals.keys()] } })
    .select("slug name")
    .lean();
  const names = new Map(departments.map((department) => [department.slug, department]));
  return {
    from,
    to,
    by,
    items: [...totals.entries()]
      .map(([slug, count]) => ({
        key: slug,
        name: names.get(slug)?.name?.fr || slug,
        count,
      }))
      .sort((a, b) => b.count - a.count),
  };
}

async function exportCsv(query = {}) {
  const { from, to } = range(query);
  const docs = await StatDaily.find(matchRange(from, to)).sort({ date: 1, metric: 1, path: 1 }).lean();
  return toCsv(docs, [
    { label: "date", value: (row) => row.date },
    { label: "metric", value: (row) => row.metric },
    { label: "path", value: (row) => row.path },
    { label: "locale", value: (row) => row.locale },
    { label: "device", value: (row) => row.device },
    { label: "count", value: (row) => row.count },
  ]);
}

async function cleanupOldStats() {
  const cutoff = statsDate(new Date(Date.now() - 730 * 24 * 60 * 60 * 1000));
  const result = await StatDaily.deleteMany({ date: { $lt: cutoff } });
  return result.deletedCount || 0;
}

module.exports = {
  normalizePath,
  recordPageView,
  recordQrScan,
  recordOrientationCompletion,
  recordDownload,
  overview,
  timeseries,
  pages,
  breakdown,
  exportCsv,
  cleanupOldStats,
};
