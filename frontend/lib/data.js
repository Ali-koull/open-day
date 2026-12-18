import { cacheLife, cacheTag } from "next/cache";
import { publicFetch } from "@/lib/api";
import {
  mapCareer,
  mapDepartment,
  mapEvent,
  mapFaculty,
  mapFaq,
  mapNews,
  mapProgram,
  mapQuestionnaire,
  mapResource,
} from "@/lib/content";
import {
  auditLog,
  careers,
  departments,
  events,
  faculty,
  faqs,
  news,
  programs,
  questionnaire,
  resources,
  stands,
  statistics,
} from "@/lib/mock-data";

function withLang(path, lang) {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}lang=${encodeURIComponent(lang || "fr")}`;
}

function list(remote) {
  return Array.isArray(remote?.items) ? remote.items : Array.isArray(remote) ? remote : null;
}

export async function getFacultyData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("faculty");
  const remote = await publicFetch(withLang("/faculty", lang), { tags: ["faculty"] });
  const mapped = mapFaculty(remote);
  if (!mapped) return faculty;
  return {
    ...faculty,
    ...mapped,
    name: mapped.name || faculty.name,
    subtitle: mapped.subtitle || faculty.subtitle,
    slogan: mapped.slogan || faculty.slogan,
    intro: mapped.intro || faculty.intro,
    mission: mapped.mission || faculty.mission,
    deanMessage: mapped.deanMessage || faculty.deanMessage,
    deanName: mapped.deanName || faculty.deanName,
    deanRole: mapped.deanRole || faculty.deanRole,
    history: mapped.history || faculty.history,
    values: mapped.values?.length ? mapped.values : faculty.values,
    figures: mapped.figures?.length ? mapped.figures : faculty.figures,
    infrastructures: mapped.infrastructures || faculty.infrastructures,
    studentLife: mapped.studentLife || faculty.studentLife,
    contacts: { ...faculty.contacts, ...(mapped.contacts || {}) },
    access: { ...faculty.access, ...(mapped.access || {}) },
    social: mapped.social?.length ? mapped.social : faculty.social,
  };
}

function mergeDepartment(mapped) {
  const base = departments.find((department) => department.slug === mapped.slug);
  if (!base) return mapped;
  return {
    ...base,
    ...mapped,
    name: mapped.name || base.name,
    tagline: mapped.tagline || base.tagline,
    description: mapped.description || base.description,
    cardImage: mapped.cardImage || base.cardImage,
    coverImage: mapped.coverImage || base.coverImage,
    icon: mapped.icon || base.icon,
    accentColor: mapped.accentColor || base.accentColor,
    pageUrl: mapped.pageUrl || base.pageUrl,
    sourceUrl: mapped.sourceUrl || base.sourceUrl,
    domains: mapped.domains?.length ? mapped.domains : base.domains,
    skills: mapped.skills?.length ? mapped.skills : base.skills,
    labs: mapped.labs?.length ? mapped.labs : base.labs,
    activities: mapped.activities?.length ? mapped.activities : base.activities,
    organization: mapped.organization || base.organization,
    manager: mapped.manager || base.manager,
    contacts: { ...base.contacts, ...(mapped.contacts || {}) },
    updatedAt: mapped.updatedAt || base.updatedAt,
  };
}

function mergeProgram(mapped) {
  const base = programs.find((program) => program.slug === mapped.slug);
  if (!base) return mapped;
  return {
    ...base,
    ...mapped,
    duration: mapped.duration || base.duration,
    sourceUrl: mapped.sourceUrl || base.sourceUrl,
    accessUpdated: mapped.accessUpdated || base.accessUpdated,
  };
}

export async function getDepartmentsData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("departments");
  const remote = list(await publicFetch(withLang("/departments?limit=100", lang), { tags: ["departments"] }));
  return remote?.length ? remote.map(mapDepartment).map(mergeDepartment) : departments;
}

export async function getDepartmentData(slug, lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("departments", `department-${slug}`);
  const remote = await publicFetch(withLang(`/departments/${slug}`, lang), {
    tags: ["departments", `department-${slug}`],
  });
  const mapped = mapDepartment(remote);
  return mapped ? mergeDepartment(mapped) : departments.find((department) => department.slug === slug) || null;
}

export async function getProgramsData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("programs");
  const remote = list(await publicFetch(withLang("/programs?limit=100", lang), { tags: ["programs"] }));
  return remote?.length ? remote.map(mapProgram).map(mergeProgram) : programs;
}

export async function getProgramData(slug, lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("programs", `program-${slug}`);
  const remote = await publicFetch(withLang(`/programs/${slug}`, lang), {
    tags: ["programs", `program-${slug}`],
  });
  const mapped = mapProgram(remote);
  return mapped ? mergeProgram(mapped) : programs.find((program) => program.slug === slug) || null;
}

export async function getCareersData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("careers");
  const remote = list(await publicFetch(withLang("/careers?limit=100", lang), { tags: ["careers"] }));
  return remote ? remote.map(mapCareer) : careers;
}

export async function getEventsData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("events");
  const remote = list(await publicFetch(withLang("/events?limit=100", lang), { tags: ["events"] }));
  return remote ? remote.map(mapEvent) : events;
}

export async function getStandsData() {
  "use cache";
  cacheLife("hours");
  cacheTag("events");
  return stands;
}

export async function getNewsData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("news");
  const remote = list(await publicFetch(withLang("/news?limit=100", lang), { tags: ["news"] }));
  return remote?.length ? remote.map(mapNews) : news;
}

export async function getNewsItemData(slug, lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("news", `news-${slug}`);
  const remote = await publicFetch(withLang(`/news/${slug}`, lang), {
    tags: ["news", `news-${slug}`],
  });
  return mapNews(remote) || news.find((item) => item.slug === slug) || null;
}

export async function getFaqsData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("faqs");
  const remote = list(await publicFetch(withLang("/faqs?limit=100", lang), { tags: ["faqs"] }));
  return remote?.length ? remote.map(mapFaq) : faqs;
}

export async function getResourcesData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("resources");
  const remote = list(await publicFetch(withLang("/resources?limit=100", lang), { tags: ["resources"] }));
  return remote?.length ? remote.map(mapResource) : resources;
}

export async function getQuestionnaireData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("questionnaire");
  const remote = await publicFetch(withLang("/orientation/questionnaire", lang), {
    tags: ["questionnaire"],
  });
  return mapQuestionnaire(remote, questionnaire) || questionnaire;
}

export async function getStatisticsData() {
  "use cache";
  cacheLife("minutes");
  cacheTag("statistics");
  return statistics;
}

export async function getAuditData() {
  "use cache";
  cacheLife("minutes");
  cacheTag("audit");
  return auditLog;
}

export async function getPublicStaticData() {
  "use cache";
  cacheLife("max");
  cacheTag("static");
  return {
    siteName: faculty.name,
    departments,
    programs,
    news,
    faqs,
  };
}
