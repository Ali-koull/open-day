import { apiFetch } from "@/lib/api";
import { durationLabel, localizeRightsPart, mediaUrl } from "@/lib/content";

const emptyLocalized = () => ({ fr: "", ar: "", en: "" });

function localizedValue(value) {
  if (!value) return emptyLocalized();
  if (typeof value === "string") return { fr: value, ar: value, en: value };
  const fr = value.fr || "";
  return { fr, ar: value.ar || fr, en: value.en || fr };
}

function joinLocalizedField(items = [], pick = (item) => item) {
  const buckets = { fr: [], ar: [], en: [] };
  for (const item of items) {
    const value = localizedValue(pick(item));
    for (const lang of Object.keys(buckets)) {
      if (value[lang]) buckets[lang].push(value[lang]);
    }
  }
  return {
    fr: buckets.fr.join(" · "),
    ar: buckets.ar.join(" · "),
    en: buckets.en.join(" · "),
  };
}
const categoriesFromApi = {
  new_students: "newStudents",
  parents: "parents",
  orientation: "orientation",
  practical: "practical",
};
const categoriesToApi = {
  newStudents: "new_students",
  parents: "parents",
  orientation: "orientation",
  practical: "practical",
};

function idOf(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return String(value._id || value.id || "");
}

function slugOf(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value.slug || "";
}

function dateOnly(value) {
  return value ? String(value).slice(0, 10) : "";
}

function lines(value) {
  return String(value || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function localizedLines(items = []) {
  const result = emptyLocalized();
  for (const lang of ["fr", "ar", "en"]) {
    result[lang] = items
      .map((item) => (typeof item === "string" ? item : item?.[lang]))
      .filter(Boolean)
      .join("\n");
  }
  return result;
}

function toLocalizedArray(value) {
  if (Array.isArray(value)) {
    return value.filter((item) => item && (item.fr || item.ar || item.en));
  }
  if (!value || typeof value !== "object") return [];
  const buckets = { fr: lines(value.fr), ar: lines(value.ar), en: lines(value.en) };
  const length = Math.max(buckets.fr.length, buckets.ar.length, buckets.en.length);
  return Array.from({ length }, (_, index) => ({
    fr: buckets.fr[index] || "",
    ar: buckets.ar[index] || "",
    en: buckets.en[index] || "",
  })).filter((item) => item.fr || item.ar || item.en);
}

function durationToLocalized(duration) {
  if (!duration || !duration.value) return emptyLocalized();
  const label = durationLabel(duration);
  if (!label || typeof label === "string") return { ...emptyLocalized(), fr: label || "" };
  return { ...emptyLocalized(), ...label };
}

function durationFromLocalized(value) {
  const text = [value?.fr, value?.en, value?.ar].find(Boolean) || "";
  const match = String(text).match(/(\d+)/);
  const number = match ? Number(match[1]) : 3;
  const semesters = /semestre|semester|فصل/i.test(String(text));
  return { value: Math.min(Math.max(number || 3, 1), 12), unit: semesters ? "semesters" : "years" };
}

function activityPayload(items, type) {
  return items.map((title) => ({ type, title }));
}

function departmentPayload(record) {
  return {
    name: record.name || emptyLocalized(),
    slug: record.slug,
    tagline: record.tagline || emptyLocalized(),
    description: record.description || emptyLocalized(),
    studyOrganization: record.organization || record.studyOrganization || emptyLocalized(),
    accentColor: record.accentColor || "#1D4ED8",
    domains: toLocalizedArray(record.domains),
    skills: toLocalizedArray(record.skills),
    activities: [
      ...activityPayload(toLocalizedArray(record.labs), "lab"),
      ...activityPayload(toLocalizedArray(record.activities), "project"),
    ],
    order: Number(record.order) || 1,
    contacts: record.contacts || {},
  };
}

function programPayload(record, departments) {
  const department = departments.find((item) => item.slug === record.department);
  if (!department) throw new Error("A department is required.");
  return {
    title: record.title || emptyLocalized(),
    slug: record.slug,
    department: department.id,
    level: record.level,
    duration: durationFromLocalized(record.duration),
    objectives: record.objectives || emptyLocalized(),
    accessConditions: record.accessConditions || emptyLocalized(),
    outline: record.outline || emptyLocalized(),
    furtherStudies: record.furtherStudies || emptyLocalized(),
    skills: toLocalizedArray(record.skills),
    accessConditionsUpdatedAt: record.accessUpdated || null,
    officialSourceUrl: record.sourceUrl || "",
    careers: (record.careers || []).map(idOf).filter(Boolean),
    tags: record.tags || [],
  };
}

function careerPayload(record, departments) {
  return {
    title: record.title || emptyLocalized(),
    sector: record.sector || emptyLocalized(),
    description: record.description || emptyLocalized(),
    furtherStudies: record.furtherStudies || emptyLocalized(),
    departments: (record.departments || [])
      .map((slug) => departments.find((item) => item.slug === slug)?.id)
      .filter(Boolean),
  };
}

function eventPayload(record, departments) {
  const department = departments.find((item) => item.slug === record.department);
  return {
    title: record.title || emptyLocalized(),
    description: record.description || emptyLocalized(),
    location: record.location || emptyLocalized(),
    stand: eventStand(record),
    type: record.type === "stand" ? "other" : record.type,
    date: record.date,
    startTime: record.startTime,
    endTime: record.endTime,
    department: department?.id || null,
    featured: Boolean(record.featured),
  };
}

function eventStand(record) {
  if (record.stand && typeof record.stand === "object") {
    return { ...emptyLocalized(), ...record.stand };
  }
  if (typeof record.stand === "string") {
    return { ...emptyLocalized(), ...(record.standLocalized || {}), fr: record.stand };
  }
  return record.stand || emptyLocalized();
}

function resourcePayload(record, departments) {
  const department = departments.find((item) => item.slug === record.department);
  const holder = record.usageRights?.fr || record.usageRights?.en || record.rights?.holder || "";
  return {
    title: record.title || emptyLocalized(),
    type: record.type,
    url: record.url || "",
    ...(record.fileId ? { file: record.fileId } : {}),
    department: department?.id || null,
    rights: { ...(record.rights || {}), holder },
    updatedDate: record.updatedAt || undefined,
  };
}

function faqPayload(record) {
  return {
    question: record.question || emptyLocalized(),
    answer: record.answer || emptyLocalized(),
    category: categoriesToApi[record.category] || record.category,
    order: Number(record.order) || 0,
  };
}

function newsPayload(record) {
  return {
    title: record.title || emptyLocalized(),
    slug: record.slug,
    summary: record.summary || emptyLocalized(),
    body: record.body || emptyLocalized(),
    ...(record.coverImageId ? { coverImage: record.coverImageId } : {}),
  };
}

function userPayload(record, departments, includePassword = false) {
  const department = departments.find((item) => item.slug === record.department);
  const payload = {
    name: record.name,
    email: record.email,
    role: record.role,
    departmentId: record.role === "manager" ? department?.id || null : null,
  };
  if (includePassword && record.password) payload.password = record.password;
  return payload;
}

export function mapFaculty(remote) {
  if (!remote) return null;
  return {
    ...remote,
    id: idOf(remote),
    status: "published",
    intro: remote.presentation || emptyLocalized(),
    mission: remote.studentLife || emptyLocalized(),
    deanName: "",
    deanRole: emptyLocalized(),
    university: remote.university || emptyLocalized(),
    contacts: { ...remote.contacts, address: remote.contacts?.address || emptyLocalized() },
    access: { ...remote.access, hours: remote.access?.hours || emptyLocalized() },
    social: (remote.socialLinks || []).map((link) => ({
      label: link.platform,
      url: link.url,
      icon: String(link.platform || "").toLowerCase(),
    })),
    infrastructures: joinLocalizedField(remote.infrastructures || [], (item) =>
      item.description?.fr || item.description?.ar || item.description?.en
        ? item.description
        : item.title,
    ),
  };
}

export function facultyPayload(record) {
  return {
    name: record.name || emptyLocalized(),
    presentation: record.intro || record.presentation || emptyLocalized(),
    studentLife: record.mission || record.studentLife || emptyLocalized(),
    deanMessage: record.deanMessage || emptyLocalized(),
    slogan: record.slogan || emptyLocalized(),
    contacts: record.contacts || {},
    access: record.access || {},
    socialLinks: (record.social || []).map((link) => ({ platform: link.label, url: link.url })),
    ...(record.publicUrl ? { publicUrl: record.publicUrl } : {}),
  };
}

export function mapDepartment(remote) {
  if (!remote) return null;
  const activities = remote.activities || [];
  return {
    ...remote,
    id: idOf(remote),
    status: remote.status || "draft",
    domains: localizedLines(remote.domains),
    skills: localizedLines(remote.skills),
    organization: remote.studyOrganization || emptyLocalized(),
    labs: localizedLines(activities.filter((item) => item.type === "lab").map((item) => item.title)),
    activities: localizedLines(activities.filter((item) => item.type !== "lab").map((item) => item.title)),
    manager: "",
  };
}

export function mapProgram(remote) {
  if (!remote) return null;
  return {
    ...remote,
    id: idOf(remote),
    status: remote.status || "draft",
    department: slugOf(remote.department),
    duration: durationToLocalized(remote.duration),
    credits: "",
    skills: localizedLines(remote.skills),
    careers: (remote.careers || []).map(idOf).filter(Boolean),
    accessUpdated: dateOnly(remote.accessConditionsUpdatedAt),
    sourceUrl: remote.officialSourceUrl || "",
  };
}

export function mapCareer(remote) {
  if (!remote) return null;
  return {
    ...remote,
    id: idOf(remote),
    status: remote.status || "draft",
    departments: (remote.departments || []).map(slugOf).filter(Boolean),
  };
}

export function mapEvent(remote) {
  if (!remote) return null;
  return {
    ...remote,
    id: idOf(remote),
    status: remote.status || "draft",
    date: dateOnly(remote.date),
    department: slugOf(remote.department) || null,
    stand:
      remote.stand && typeof remote.stand === "object"
        ? { ...emptyLocalized(), ...remote.stand }
        : { ...emptyLocalized(), fr: remote.stand || "" },
  };
}

export function mapResource(remote) {
  if (!remote) return null;
  const holder = remote.rights?.holder || "";
  return {
    ...remote,
    id: idOf(remote),
    status: remote.status || "draft",
    department: slugOf(remote.department) || null,
    url: remote.url || mediaUrl(remote.file, ""),
    fileId: idOf(remote.file),
    usageRights: holder ? localizeRightsPart(holder) : emptyLocalized(),
    updatedAt: dateOnly(remote.updatedDate || remote.updatedAt),
  };
}

export function mapFaq(remote) {
  if (!remote) return null;
  return {
    ...remote,
    id: idOf(remote),
    status: remote.status || "draft",
    category: categoriesFromApi[remote.category] || remote.category,
  };
}

export function mapNews(remote) {
  if (!remote) return null;
  return {
    ...remote,
    id: idOf(remote),
    status: remote.status || "draft",
    coverImageId: idOf(remote.coverImage),
    coverImage: mediaUrl(remote.coverImage, ""),
    publishDate: dateOnly(remote.publishedAt || remote.createdAt),
    author: "",
  };
}

export function mapUser(remote, departments = []) {
  if (!remote) return null;
  const departmentId = idOf(remote.departmentId);
  const department = departments.find((item) => item.id === departmentId);
  return {
    ...remote,
    id: idOf(remote),
    department: department?.slug || slugOf(remote.departmentId) || "",
    departmentId,
    lastLogin: remote.lastLoginAt || remote.lastLogin || "",
  };
}

export function mapMessage(remote) {
  if (!remote) return null;
  return {
    ...remote,
    id: idOf(remote),
    message: remote.body || remote.message || "",
    receivedAt: remote.createdAt || remote.receivedAt || "",
    department: slugOf(remote.department) || null,
  };
}

export function mapAudit(remote) {
  if (!remote) return null;
  const resourceType = remote.resource || "";
  const summary = remote.summary || "";
  return {
    ...remote,
    id: idOf(remote),
    date: remote.createdAt || remote.date || "",
    user: remote.userId?.name || remote.user || "",
    action: remote.action || "update",
    resource: summary || resourceType,
    resourceType,
    summary,
    meta: remote.meta || {},
  };
}

export function mapQuestionnaire(questions = []) {
  return {
    id: "api-questionnaire",
    title: {
      fr: "Questionnaire d'aide à l'orientation",
      ar: "استبيان المساعدة على التوجيه",
      en: "Orientation helper questionnaire",
    },
    intro: {
      fr: "Répondez à quelques questions pour découvrir les départements et formations qui correspondent à vos centres d'intérêt.",
      ar: "أجب عن بعض الأسئلة لاكتشاف الأقسام والتكوينات التي تناسب اهتماماتك.",
      en: "Answer a few questions to discover the departments and programs that match your interests.",
    },
    questions: questions.map((question) => ({
      id: idOf(question),
      type: question.type,
      question: question.text || emptyLocalized(),
      options: (question.options || []).map((option) => ({
        id: idOf(option),
        label: option.label || emptyLocalized(),
        weights: {},
      })),
    })),
  };
}

async function listResource(resource, params = {}) {
  const query = new URLSearchParams({ limit: "100", ...params });
  const items = await apiFetch(`/admin/${resource}?${query.toString()}`, { auth: true });
  return Array.isArray(items) ? items : [];
}

export async function fetchAdminSnapshot(user) {
  const isAdmin = user?.role === "admin";
  const [departmentsRaw, programsRaw, careersRaw, eventsRaw, resourcesRaw, facultyRaw, messagesRaw] =
    await Promise.all([
      listResource("departments"),
      listResource("programs"),
      listResource("careers"),
      listResource("events"),
      listResource("resources"),
      apiFetch("/admin/faculty", { auth: true }).catch(() => null),
      listResource("messages"),
    ]);

  const [faqsRaw, newsRaw, usersRaw, auditRaw, questionsRaw] = isAdmin
    ? await Promise.all([
        listResource("faqs"),
        listResource("news"),
        listResource("users"),
        listResource("audit-logs"),
        listResource("orientation/questions"),
      ])
    : [[], [], [], [], []];

  const departments = departmentsRaw.map(mapDepartment);
  const careers = careersRaw.map(mapCareer);
  const programs = programsRaw.map(mapProgram);
  const events = eventsRaw.map(mapEvent);
  const resources = resourcesRaw.map(mapResource);
  const faqs = faqsRaw.map(mapFaq);
  const news = newsRaw.map(mapNews);
  const users = usersRaw.map((item) => mapUser(item, departments));
  const messages = messagesRaw.map(mapMessage);
  const audit = auditRaw.map(mapAudit);
  const faculty = mapFaculty(facultyRaw);

  return {
    faculty,
    departments,
    programs,
    careers,
    events,
    resources,
    faqs,
    news,
    users,
    messages,
    audit,
    questionnaire: mapQuestionnaire(questionsRaw),
  };
}

export function mappedSessionUser(user, departments = []) {
  return {
    ...mapUser(user, departments),
    id: idOf(user),
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "manager",
  };
}

export async function saveAdminRecord(collection, record, data, user) {
  const { departments } = data;
  if (collection === "departments") {
    return apiFetch(`/admin/departments${record.id ? `/${record.id}` : ""}`, {
      method: record.id ? "PUT" : "POST",
      auth: true,
      body: departmentPayload(record),
    });
  }
  if (collection === "programs") {
    return apiFetch(`/admin/programs${record.id ? `/${record.id}` : ""}`, {
      method: record.id ? "PUT" : "POST",
      auth: true,
      body: programPayload(record, departments),
    });
  }
  if (collection === "careers") {
    return apiFetch(`/admin/careers${record.id ? `/${record.id}` : ""}`, {
      method: record.id ? "PUT" : "POST",
      auth: true,
      body: careerPayload(record, departments),
    });
  }
  if (collection === "events") {
    return apiFetch(`/admin/events${record.id ? `/${record.id}` : ""}`, {
      method: record.id ? "PUT" : "POST",
      auth: true,
      body: eventPayload(record, departments),
    });
  }
  if (collection === "resources") {
    return apiFetch(`/admin/resources${record.id ? `/${record.id}` : ""}`, {
      method: record.id ? "PUT" : "POST",
      auth: true,
      body: resourcePayload(record, departments),
    });
  }
  if (collection === "faqs") {
    return apiFetch(`/admin/faqs${record.id ? `/${record.id}` : ""}`, {
      method: record.id ? "PUT" : "POST",
      auth: true,
      body: faqPayload(record),
    });
  }
  if (collection === "news") {
    return apiFetch(`/admin/news${record.id ? `/${record.id}` : ""}`, {
      method: record.id ? "PUT" : "POST",
      auth: true,
      body: newsPayload(record),
    });
  }
  if (collection === "users") {
    if (user?.role !== "admin") throw new Error("Only administrators can manage users.");
    return apiFetch(`/admin/users${record.id ? `/${record.id}` : ""}`, {
      method: record.id ? "PUT" : "POST",
      auth: true,
      body: userPayload(record, departments, !record.id),
    });
  }
  throw new Error("Unsupported collection.");
}

export async function saveAdminStatus(collection, id, status) {
  return apiFetch(`/admin/${collection}/${id}/status`, {
    method: "PATCH",
    auth: true,
    body: { status },
  });
}

export async function deleteAdminRecord(collection, id) {
  return apiFetch(`/admin/${collection}/${id}`, { method: "DELETE", auth: true });
}

export async function saveAdminFaculty(record) {
  return apiFetch("/admin/faculty", { method: "PUT", auth: true, body: facultyPayload(record) });
}

export async function saveAdminMessage(id, status) {
  return apiFetch(`/admin/messages/${id}`, { method: "PATCH", auth: true, body: { status } });
}

export async function setAdminUserStatus(id, active) {
  return apiFetch(`/admin/users/${id}/status`, { method: "PATCH", auth: true, body: { active } });
}

export async function resetAdminUserPassword(id) {
  return apiFetch(`/admin/users/${id}/reset-password`, { method: "POST", auth: true });
}

export async function updateAdminProfile(payload) {
  return apiFetch("/auth/me", { method: "PATCH", auth: true, body: payload });
}

export async function changeAdminPassword(currentPassword, newPassword) {
  return apiFetch("/auth/me/password", {
    method: "PATCH",
    auth: true,
    body: { currentPassword, newPassword },
  });
}
