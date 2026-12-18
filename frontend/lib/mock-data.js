import {
  officialDepartments,
  officialFaqs,
  officialFaculty,
  officialFigures,
  officialNews,
  officialPrograms,
  officialQuestionnaire,
  officialResources,
} from "@/lib/official-faculty-data";

// Portal-authored fallback data mirroring the official backend seed
// (backend/src/seed/seedFaculty.js). Official French facts are kept as-is and
// ar/en are intentionally left empty so the interface falls back to French
// instead of inventing translations. Missing official information is left
// empty / null (see TODO items reported with the project).
const L = (fr, ar = "", en = "") => ({ fr, ar, en });

const NEWS_AUTHOR = "Site officiel de la Faculté des Sciences";
const RESOURCE_RIGHTS =
  "Université M’Hamed Bougara de Boumerdès — Faculté des Sciences — Source officielle, droits à confirmer";
const FAQ_CATEGORIES = {
  new_students: "newStudents",
  parents: "parents",
  orientation: "orientation",
  practical: "practical",
};

const DEAN_ROLE = "Doyen de la Faculté des Sciences";
const DEAN_NAME = "Pr. Abdelhakim DAOUI";
// Official founding fact (decree 98-189 of 2 June 1998).
const HISTORY =
  "La Faculté des Sciences a été créée en 1998 par le décret n° 98-189 du 2 juin 1998.";
const OPENING_HOURS = "Samedi - Jeudi : 08:00 - 18:00";

export const siteConfig = {
  name: "Portail Portes Ouvertes",
  defaultLocale: "fr",
  publicUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://fs.univ-boumerdes.dz/",
};

export const faculty = {
  name: L(officialFaculty.name.fr, "", "Faculty of Sciences"),
  university: L("Université M’Hamed Bougara de Boumerdès"),
  subtitle: L(""),
  slogan: L(officialFaculty.slogan.fr),
  intro: L(officialFaculty.presentation.fr),
  // No official mission statement exists → empty and hidden by the UI (TODO).
  mission: L(""),
  deanMessage: L(officialFaculty.deanMessage.fr),
  deanName: DEAN_NAME,
  deanRole: L(DEAN_ROLE),
  logo: officialFaculty.logoUrl,
  heroImage: officialFaculty.heroImageUrl,
  buildingImage: officialFaculty.buildingImageUrl,
  history: L(HISTORY),
  // No official values statement was found → empty (TODO).
  values: [],
  figures: officialFigures.map((figure) => ({
    label: L(figure.label),
    value: figure.value,
  })),
  // The official Faculty page lists six laboratories (no descriptions yet).
  infrastructures: L(officialFaculty.infrastructureTitles.join(" · ")),
  studentLife: L(officialFaculty.studentLife.fr),
  contacts: {
    // No official faculty e-mail address was found → empty (TODO).
    email: officialFaculty.contacts.email || "",
    phone: officialFaculty.contacts.phone,
    address: L(officialFaculty.contacts.address.fr),
  },
  access: {
    // Directions, transport and parking are not published officially → empty (TODO).
    directions: L(officialFaculty.access.directions.fr),
    transport: L(officialFaculty.access.transport.fr),
    parking: L(officialFaculty.access.parking.fr),
    hours: L(OPENING_HOURS),
    mapUrl: officialFaculty.access.mapUrl,
    mapEmbed: officialFaculty.access.mapUrl,
  },
  social: officialFaculty.socialLinks.map((link) => ({
    label: link.platform === "facebook" ? "Facebook" : link.platform,
    url: link.url,
    icon: link.platform,
  })),
};

export const departments = officialDepartments.map((item) => ({
  id: `dept-${item.order}`,
  order: item.order,
  status: "published",
  updatedAt: "",
  slug: item.slug,
  name: L(item.name),
  // Official department pages contain no tagline, description, domains,
  // skills, organisation, contacts or manager names → empty / null (TODO).
  tagline: L(""),
  description: L(""),
  accentColor: item.accentColor,
  icon: item.icon,
  cardImage: item.cardImage,
  coverImage: item.coverImage,
  pageUrl: item.pageUrl,
  sourceUrl: item.offerUrl,
  domains: [],
  organization: L(""),
  skills: [],
  labs: item.labs.map((title) => L(title)),
  activities: [],
  contacts: { email: "", phone: "", office: "" },
  manager: null,
}));

export const programs = officialPrograms.map((item, index) => ({
  id: `prog-${index + 1}`,
  slug: item.slug,
  title: L(item.title),
  department: item.department,
  level: item.level,
  duration: L(item.level === "master" ? "2 ans" : "3 ans"),
  // Official offer pages do not publish credits, objectives, access conditions,
  // outlines, skills, careers or further studies → empty (TODO).
  credits: "",
  objectives: L(""),
  skills: L(""),
  accessConditions: L(""),
  accessUpdated: "",
  sourceUrl: item.sourceUrl,
  outline: L(""),
  careers: L(""),
  furtherStudies: L(""),
  accreditation: item.accreditation,
  tags: item.tags,
  status: "published",
  updatedAt: "",
}));

// No official careers, Open Day schedule or stands have been published yet.
export const careers = [];
export const eventDays = [];
export const events = [];
export const stands = [];

export const news = officialNews
  .map((item, index) => ({
    id: `news-${index + 1}`,
    slug: item.slug,
    title: L(item.title),
    summary: L(item.summary),
    body: L(item.body),
    coverImage: item.coverImage,
    publishDate: item.publishDate,
    author: NEWS_AUTHOR,
    status: "published",
  }))
  .sort((a, b) => b.publishDate.localeCompare(a.publishDate));

export const faqs = officialFaqs.map((item, index) => ({
  id: `faq-${index + 1}`,
  question: L(item.question),
  answer: L(item.answer),
  category: FAQ_CATEGORIES[item.category] || item.category,
  order: index + 1,
  status: "published",
}));

export const resources = officialResources.map((item, index) => ({
  id: `res-${index + 1}`,
  title: L(item.title),
  type: "link",
  url: item.url,
  department: item.department || null,
  usageRights: L(RESOURCE_RIGHTS),
  // The official links have no publication date in the source data.
  updatedAt: "",
  status: "published",
}));

export const questionnaire = {
  id: "q-2026",
  title: L("Questionnaire d'aide à l'orientation"),
  intro: L(
    "Répondez à quelques questions pour découvrir les départements et formations qui correspondent à vos centres d'intérêt.",
  ),
  questions: officialQuestionnaire.map((spec, questionIndex) => ({
    id: `q${questionIndex + 1}`,
    type: spec.type,
    question: L(spec.text),
    options: spec.options.map((option, optionIndex) => ({
      id: `q${questionIndex + 1}-${String.fromCharCode(97 + optionIndex)}`,
      label: L(option.label),
      weights: option.weights,
    })),
  })),
};

// No admin demo accounts/messages are shipped in the portal fallback.
export const adminUsers = [];
export const adminMessages = [];
export const auditLog = [];

// Statistics start at zero until real traffic is recorded; no invented data.
export const statistics = {
  totals: {
    visits: 0,
    visitsChange: 0,
    orientation: 0,
    qrScans: 0,
    devices: { desktop: 0, mobile: 0, tablet: 0 },
  },
  daily: [],
  topPages: [],
  perDepartment: [],
};

export function programsForDepartment(slug) {
  return programs.filter((program) => program.department === slug && program.status === "published");
}

export function careersForDepartment(slug) {
  return careers.filter((career) => career.departments.includes(slug));
}

export function departmentBySlug(slug) {
  return departments.find((department) => department.slug === slug);
}

export function programBySlug(slug) {
  return programs.find((program) => program.slug === slug);
}

export function findDepartmentName(slug) {
  const department = departmentBySlug(slug);
  return department ? department.name : null;
}

export const statusFlow = ["draft", "pending_review", "published", "archived"];
