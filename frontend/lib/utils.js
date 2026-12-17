import { format, parseISO } from "date-fns";
import { ar, enUS, fr } from "date-fns/locale";

export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

const dfLocales = { fr, ar, en: enUS };

export function formatDate(value, locale = "fr", pattern = "d MMMM yyyy") {
  if (!value) return "";
  try {
    const date = typeof value === "string" ? parseISO(value) : value;
    return format(date, pattern, { locale: dfLocales[locale] || fr });
  } catch {
    return String(value);
  }
}

export function formatShortDate(value, locale = "fr") {
  return formatDate(value, locale, "d MMM yyyy");
}

export function formatTime(value) {
  if (!value) return "";
  const text = String(value);
  if (/^\d{2}:\d{2}$/.test(text)) return text;
  try {
    const date = typeof value === "string" ? parseISO(value) : value;
    if (Number.isNaN(date.getTime())) return text.slice(0, 5);
    return format(date, "HH:mm");
  } catch {
    return text.slice(0, 5);
  }
}

export function toIsoDate(value) {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

export function slugify(value) {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function truncate(value, length = 140) {
  const text = String(value || "");
  if (text.length <= length) return text;
  return `${text.slice(0, length).trimEnd()}…`;
}

export function stripHtml(value) {
  return String(value || "").replace(/<[^>]*>/g, "");
}

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "h2",
  "h3",
  "h4",
  "a",
  "blockquote",
  "span",
  "div",
]);

export function sanitizeHtml(html) {
  if (!html) return "";
  let clean = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son\w+\s*=\s*'[^']*'/gi, "")
    .replace(/javascript:/gi, "");

  clean = clean.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (match, rawTag, attrs) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return "";
    if (match.startsWith("</")) return `</${tag}>`;
    if (tag === "a") {
      const hrefMatch = attrs.match(/href\s*=\s*["']([^"']*)["']/i);
      if (!hrefMatch) return "<a>";
      const href = hrefMatch[1].trim();
      if (!/^(https?:\/\/|\/|#|mailto:)/i.test(href)) return "<a>";
      return `<a href="${href.replace(/"/g, "&quot;")}" rel="noopener noreferrer">`;
    }
    return `<${tag}>`;
  });

  return clean;
}

export function initials(name) {
  return String(name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function percent(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export function pageRange(current, total, delta = 2) {
  const pages = [];
  const start = Math.max(1, current - delta);
  const end = Math.min(total, current + delta);
  for (let page = start; page <= end; page += 1) pages.push(page);
  return pages;
}

export function pickLocalized(value, locale) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value[locale] || value.fr || value.en || "";
  }
  return value || "";
}
