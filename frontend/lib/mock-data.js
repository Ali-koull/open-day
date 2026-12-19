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
// (backend/src/seed/seedFaculty.js). Localizable fields mirror the backend
// `{fr, ar, en}` objects; missing official information is left empty / null
// (see TODO items reported with the project).
const L = (fr, ar = "", en = "") => ({ fr, ar, en });

function joinLocalized(items = [], separator = " · ") {
  const buckets = { fr: [], ar: [], en: [] };
  for (const item of items) {
    if (!item) continue;
    if (typeof item === "string") {
      for (const lang of Object.keys(buckets)) buckets[lang].push(item);
    } else if (typeof item === "object") {
      for (const lang of Object.keys(buckets)) {
        const text = item[lang] || item.fr || "";
        if (text) buckets[lang].push(text);
      }
    }
  }
  return {
    fr: buckets.fr.join(separator),
    ar: buckets.ar.join(separator),
    en: buckets.en.join(separator),
  };
}

const NEWS_AUTHOR = L(
  "Site officiel de la Faculté des Sciences",
  "الموقع الرسمي لكلية العلوم",
  "Official website of the Faculty of Sciences",
);
const RESOURCE_RIGHTS = L(
  "Université M’Hamed Bougara de Boumerdès — Faculté des Sciences — Source officielle, droits à confirmer",
  "جامعة محمد بوغرة ببومرداس — كلية العلوم — المصدر الرسمي، الحقوق بحاجة إلى تأكيد",
  "University M'Hamed Bougara of Boumerdès — Faculty of Sciences — Official source, rights to be confirmed",
);
const FAQ_CATEGORIES = {
  new_students: "newStudents",
  parents: "parents",
  orientation: "orientation",
  practical: "practical",
};

const DEAN_ROLE = L(
  "Doyen de la Faculté des Sciences",
  "عميد كلية العلوم",
  "Dean of the Faculty of Sciences",
);
const DEAN_NAME = L(
  "Pr. Abdelhakim DAOUI",
  "الأستاذ عبد الحكيم داوي",
  "Prof. Abdelhakim DAOUI",
);
// Official founding fact (decree 98-189 of 2 June 1998).
const HISTORY = L(
  "La Faculté des Sciences a été créée en 1998 par le décret n° 98-189 du 2 juin 1998.",
  "أُنشئت كلية العلوم سنة 1998 بموجب المرسوم رقم 98-189 المؤرخ في 2 جوان 1998.",
  "The Faculty of Sciences was established in 1998 by decree No. 98-189 of 2 June 1998.",
);
const OPENING_HOURS = L(
  "Samedi - Jeudi : 08:00 - 18:00",
  "السبت - الخميس: 08:00 - 18:00",
  "Saturday - Thursday: 08:00 - 18:00",
);

export const siteConfig = {
  name: "Portail Portes Ouvertes",
  defaultLocale: "fr",
  publicUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://fs.univ-boumerdes.dz/",
};

export const faculty = {
  name: officialFaculty.name,
  university: L(
    "Université M’Hamed Bougara de Boumerdès",
    "جامعة محمد بوغرة ببومرداس",
    "University M'Hamed Bougara of Boumerdès",
  ),
  subtitle: L(""),
  slogan: officialFaculty.slogan,
  intro: officialFaculty.presentation,
  // No official mission statement exists → empty and hidden by the UI (TODO).
  mission: L(""),
  deanMessage: officialFaculty.deanMessage,
  deanName: DEAN_NAME,
  deanRole: DEAN_ROLE,
  logo: officialFaculty.logoUrl,
  heroImage: officialFaculty.heroImageUrl,
  buildingImage: officialFaculty.buildingImageUrl,
  history: HISTORY,
  // No official values statement was found → empty (TODO).
  values: [],
  figures: officialFigures.map((figure) => ({
    label: figure.label,
    value: figure.value,
  })),
  // The official Faculty page lists six laboratories (no descriptions yet).
  infrastructures: joinLocalized(officialFaculty.infrastructureTitles),
  studentLife: officialFaculty.studentLife,
  contacts: {
    // No official faculty e-mail address was found → empty (TODO).
    email: officialFaculty.contacts.email || "",
    phone: officialFaculty.contacts.phone,
    address: officialFaculty.contacts.address,
  },
  access: {
    // Directions, transport and parking are not published officially → empty (TODO).
    directions: officialFaculty.access.directions,
    transport: officialFaculty.access.transport,
    parking: officialFaculty.access.parking,
    hours: OPENING_HOURS,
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
  name: item.name,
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
  labs: item.labs,
  activities: [],
  contacts: { email: "", phone: "", office: "" },
  manager: null,
}));

export const programs = officialPrograms.map((item, index) => ({
  id: `prog-${index + 1}`,
  slug: item.slug,
  title: item.title,
  department: item.department,
  level: item.level,
  duration:
    item.level === "master"
      ? L("2 ans", "سنتان", "2 years")
      : L("3 ans", "3 سنوات", "3 years"),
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
    title: item.title,
    summary: item.summary,
    body: item.body,
    coverImage: item.coverImage,
    publishDate: item.publishDate,
    author: NEWS_AUTHOR,
    status: "published",
  }))
  .sort((a, b) => b.publishDate.localeCompare(a.publishDate));

export const faqs = officialFaqs.map((item, index) => ({
  id: `faq-${index + 1}`,
  question: item.question,
  answer: item.answer,
  category: FAQ_CATEGORIES[item.category] || item.category,
  order: index + 1,
  status: "published",
}));

export const resources = officialResources.map((item, index) => ({
  id: `res-${index + 1}`,
  title: item.title,
  type: "link",
  url: item.url,
  department: item.department || null,
  usageRights: RESOURCE_RIGHTS,
  // The official links have no publication date in the source data.
  updatedAt: "",
  status: "published",
}));

export const questionnaire = {
  id: "q-2026",
  title: L(
    "Questionnaire d'aide à l'orientation",
    "استبيان المساعدة على التوجيه",
    "Orientation helper questionnaire",
  ),
  intro: L(
    "Répondez à quelques questions pour découvrir les départements et formations qui correspondent à vos centres d'intérêt.",
    "أجب عن بعض الأسئلة لاكتشاف الأقسام والتكوينات التي تناسب اهتماماتك.",
    "Answer a few questions to discover the departments and programs that match your interests.",
  ),
  questions: officialQuestionnaire.map((spec, questionIndex) => ({
    id: `q${questionIndex + 1}`,
    type: spec.type,
    question: spec.text,
    options: spec.options.map((option, optionIndex) => ({
      id: `q${questionIndex + 1}-${String.fromCharCode(97 + optionIndex)}`,
      label: option.label,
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
