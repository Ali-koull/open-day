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
    mission: mapped.mission || faculty.mission,
    deanName: mapped.deanName || faculty.deanName,
    deanRole: mapped.deanRole || faculty.deanRole,
    history: mapped.history || faculty.history,
    values: mapped.values?.length ? mapped.values : faculty.values,
    figures: mapped.figures?.length ? mapped.figures : faculty.figures,
    infrastructures: mapped.infrastructures || faculty.infrastructures,
    studentLife: mapped.studentLife || faculty.studentLife,
  };
}

export async function getDepartmentsData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("departments");
  const remote = list(await publicFetch(withLang("/departments?limit=100", lang), { tags: ["departments"] }));
  return remote ? remote.map(mapDepartment) : departments;
}

export async function getDepartmentData(slug, lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("departments", `department-${slug}`);
  const remote = await publicFetch(withLang(`/departments/${slug}`, lang), {
    tags: ["departments", `department-${slug}`],
  });
  return mapDepartment(remote) || departments.find((department) => department.slug === slug) || null;
}

export async function getProgramsData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("programs");
  const remote = list(await publicFetch(withLang("/programs?limit=100", lang), { tags: ["programs"] }));
  return remote ? remote.map(mapProgram) : programs;
}

export async function getProgramData(slug, lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("programs", `program-${slug}`);
  const remote = await publicFetch(withLang(`/programs/${slug}`, lang), {
    tags: ["programs", `program-${slug}`],
  });
  return mapProgram(remote) || programs.find((program) => program.slug === slug) || null;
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
  return remote ? remote.map(mapNews) : news;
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
  return remote ? remote.map(mapFaq) : faqs;
}

export async function getResourcesData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("resources");
  const remote = list(await publicFetch(withLang("/resources?limit=100", lang), { tags: ["resources"] }));
  return remote ? remote.map(mapResource) : resources;
}

export async function getQuestionnaireData(lang = "fr") {
  "use cache";
  cacheLife("hours");
  cacheTag("questionnaire");
  const remote = await publicFetch(withLang("/orientation/questionnaire", lang), {
    tags: ["questionnaire"],
  });
  return mapQuestionnaire(remote) || questionnaire;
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
