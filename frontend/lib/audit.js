import { localized, t } from "@/lib/i18n";

const STATUS_KEYS = {
  draft: "common.draft",
  pending_review: "common.pendingReview",
  published: "common.published",
  archived: "common.archived",
  new: "admin.messages.new",
  read: "admin.messages.read",
  answered: "admin.messages.answered",
  active: "admin.users.active",
  inactive: "admin.users.inactive",
};

const RESOURCE_MAP = {
  department: "departments",
  departments: "departments",
  program: "programs",
  programs: "programs",
  career: "careers",
  careers: "careers",
  event: "events",
  events: "events",
  resource: "resources",
  resources: "resources",
  faq: "faqs",
  faqs: "faqs",
  news: "news",
  question: "questions",
  questions: "questions",
  orientation: "questions",
  faculty: "faculty",
  media: "media",
  medialibrary: "media",
  message: "messages",
  messages: "messages",
  user: "users",
  users: "users",
  auth: "auth",
  stats: "stats",
  statistics: "stats",
  qr: "qr",
  audit: "audit",
  auditlogs: "audit",
  other: "other",
};

const CONTENT_LOOKUPS = {
  department: ["departments", "name"],
  program: ["programs", "title"],
  career: ["careers", "title"],
  event: ["events", "title"],
  resource: ["resources", "title"],
  faq: ["faqs", "question"],
  news: ["news", "title"],
};

const EXACT_DETAILS = {
  "Media metadata updated": "admin.audit.details.mediaUpdated",
  "Media deleted": "admin.audit.details.mediaDeleted",
  "Faculty information updated": "admin.audit.details.facultyUpdated",
  "Message deleted": "admin.audit.details.messageDeleted",
  "Sent a password reset link": "admin.audit.details.resetSent",
  "Successful login": "admin.audit.details.loginSuccess",
  "Login attempt on locked account": "admin.audit.details.loginLocked",
  "Invalid password": "admin.audit.details.loginInvalid",
  Logout: "admin.audit.details.logout",
};

function normalizeResource(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

export function auditActionLabel(action, messages) {
  const code = String(action || "").trim();
  const key = `admin.audit.actions.${code}`;
  const label = t(messages, key);
  return label === key ? t(messages, "admin.audit.actions.other") : label;
}

export function auditResourceLabel(resource, messages) {
  const key = RESOURCE_MAP[normalizeResource(resource)] || "other";
  return t(messages, `admin.audit.resources.${key}`);
}

function statusLabel(code, messages) {
  const key = STATUS_KEYS[code];
  return key ? t(messages, key) : String(code || "");
}

function resolveContentTitle(resourceCode, title, locale, data) {
  if (!data) return locale === "fr" ? title : "";
  const code = String(resourceCode || "").toLowerCase();
  if (code === "question") {
    const items = data.questionnaire?.questions || [];
    const match = items.find((item) =>
      ["fr", "ar", "en"].some((lang) => item.question?.[lang] === title),
    );
    return match ? localized(match.question, locale) : locale === "fr" ? title : "";
  }
  const lookup = CONTENT_LOOKUPS[code];
  if (!lookup) return locale === "fr" ? title : "";
  const [collection, field] = lookup;
  const items = Array.isArray(data[collection]) ? data[collection] : [];
  const match = items.find((item) => {
    const value = item[field];
    if (!value) return false;
    if (typeof value === "string") return value === title;
    return Object.values(value).includes(title);
  });
  if (!match) return locale === "fr" ? title : "";
  return localized(match[field], locale);
}

export function auditDetail(row, messages, locale, data) {
  if (!row) return "";
  const summary = String(row.summary || "").trim();
  if (!summary) return "";

  const from = row.meta?.from;
  const to = row.meta?.to;
  const statusMatch = summary.match(/status\s+(\S+)\s*->\s*(\S+)/i);
  if ((from && to) || statusMatch) {
    const previous = from || statusMatch[1];
    const next = to || statusMatch[2];
    return t(messages, "admin.audit.details.statusChanged", {
      from: statusLabel(previous, messages),
      to: statusLabel(next, messages),
    });
  }

  let match = summary.match(/^Reordered\s+(\d+)\s+items?$/i);
  if (match) return t(messages, "admin.audit.details.reordered", { count: match[1] });

  match = summary.match(/^Uploaded\s+(.+)$/);
  if (match) return t(messages, "admin.audit.details.uploaded", { name: match[1] });

  if (EXACT_DETAILS[summary]) return t(messages, EXACT_DETAILS[summary]);

  match = summary.match(/^Message marked\s+(\w+)/i);
  if (match) {
    return t(messages, "admin.audit.details.messageMarked", {
      status: statusLabel(match[1], messages),
    });
  }

  match = summary.match(/^Created user\s+(.+)$/);
  if (match) return t(messages, "admin.audit.details.userCreated", { email: match[1] });

  match = summary.match(/^Updated user\s+(.+)$/);
  if (match) return t(messages, "admin.audit.details.userUpdated", { email: match[1] });

  match = summary.match(/^Activated user\s+(.+)$/);
  if (match) return t(messages, "admin.audit.details.userActivated", { email: match[1] });

  match = summary.match(/^Deactivated user\s+(.+)$/);
  if (match) return t(messages, "admin.audit.details.userDeactivated", { email: match[1] });

  match = summary.match(/^Failed login for\s+(.+)$/);
  if (match) return t(messages, "admin.audit.details.loginFailed", { email: match[1] });

  match = summary.match(/^(GET|POST|PUT|PATCH|DELETE)\s+(\/\S*)$/);
  if (match) {
    return t(messages, "admin.audit.details.request", { method: match[1], path: match[2] });
  }

  match = summary.match(/^[^:]+:\s*([\s\S]+)$/);
  if (match) return resolveContentTitle(row.resourceType, match[1].trim(), locale, data);

  return "";
}
