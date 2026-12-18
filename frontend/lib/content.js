import { API_URL } from "@/lib/api";

const origin = (() => {
  try {
    return new URL(API_URL).origin;
  } catch {
    return "";
  }
})();

const fallbackImages = {
  logo: "/brand/fs-mark.png",
  hero: "/images/campus/campus-hero.jpg",
  faculty: "/images/campus/campus-dean.jpg",
  news: "/images/news/calendrier.jpg",
  campus: "/images/campus/campus-hero.jpg",
};

const officialDepartmentSlugs = new Set([
  "informatique",
  "mathematiques",
  "tronc-commun",
  "physique",
  "chimie",
  "biologie",
  "agronomie",
  "staps",
]);

function departmentImage(slug, kind = "card") {
  return officialDepartmentSlugs.has(slug)
    ? `/images/departments/${slug}-${kind}.jpg`
    : fallbackImages.campus;
}

export function mediaUrl(value, fallback = "") {
  if (!value) return fallback;
  const url = typeof value === "string" ? value : value.url;
  if (!url) return fallback;
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:")) return url;
  // Local public assets (official seed images, brand assets) are served by the frontend.
  if (!url.startsWith("/uploads/")) {
    return url.startsWith("/") ? url : `/${url}`;
  }
  return `${origin}${url}`;
}

function joinLocalizedList(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item : item?.title || item?.label || ""))
      .filter(Boolean)
      .join(" · ");
  }
  return value || "";
}

function durationLabel(duration) {
  if (!duration) return "";
  if (typeof duration === "string") return duration;
  if (!duration.value) return "";
  const value = Number(duration.value);
  if (duration.unit === "semesters") {
    return { fr: `${value} ${value === 1 ? "semestre" : "semestres"}`, ar: "", en: "" };
  }
  return { fr: `${value} ${value === 1 ? "an" : "ans"}`, ar: "", en: "" };
}

export function mapFaculty(remote) {
  if (!remote) return null;
  return {
    ...remote,
    status: "published",
    intro: remote.presentation || "",
    mission: "",
    deanName: "",
    deanRole: "",
    logo: mediaUrl(remote.logo, fallbackImages.logo),
    heroImage: mediaUrl(remote.heroImage, fallbackImages.hero),
    buildingImage: mediaUrl(remote.buildingImage, fallbackImages.faculty),
    infrastructures: (remote.infrastructures || [])
      .map((item) => item.description || item.title)
      .filter(Boolean)
      .join(" · "),
    social: (remote.socialLinks || []).map((link) => ({
      label: link.platform,
      url: link.url,
      icon: String(link.platform || "").toLowerCase(),
    })),
  };
}

export function mapDepartment(remote) {
  if (!remote) return null;
  const slug = remote.slug || "";
  const activities = remote.activities || [];
  const contacts = remote.contacts || {};
  return {
    ...remote,
    status: "published",
    cardImage: mediaUrl(remote.cardImage, departmentImage(slug, "card")),
    coverImage: mediaUrl(remote.coverImage, departmentImage(slug, "cover")),
    organization: remote.studyOrganization || "",
    labs: activities.filter((item) => item.type === "lab").map((item) => item.title),
    activities: activities.filter((item) => item.type !== "lab").map((item) => item.title),
    contacts: {
      email: contacts.email || "",
      phone: contacts.phone || "",
      office: contacts.location || "",
    },
    manager: "",
  };
}

export function mapProgram(remote) {
  if (!remote) return null;
  return {
    ...remote,
    status: "published",
    department: remote.department?.slug || remote.department || "",
    duration: durationLabel(remote.duration),
    credits: remote.credits || "",
    skills: joinLocalizedList(remote.skills),
    careers: Array.isArray(remote.careers) && remote.careers.some((item) => typeof item === "object")
      ? remote.careers.map((item) => item.title).filter(Boolean).join(" · ")
      : remote.careers,
    accessUpdated: remote.accessConditionsUpdatedAt ? String(remote.accessConditionsUpdatedAt).slice(0, 10) : "",
    sourceUrl: remote.officialSourceUrl || "",
  };
}

export function mapCareer(remote) {
  if (!remote) return null;
  return {
    ...remote,
    status: "published",
    departments: (remote.departments || []).map((item) => item?.slug || item),
  };
}

export function mapEvent(remote) {
  if (!remote) return null;
  const date = remote.date ? String(remote.date).slice(0, 10) : "";
  return { ...remote, status: "published", date, department: remote.department?.slug || remote.department || null };
}

export function mapResource(remote) {
  if (!remote) return null;
  const usageRights = [remote.rights?.holder, remote.rights?.license].filter(Boolean).join(" — ");
  return {
    ...remote,
    status: "published",
    department: remote.department?.slug || remote.department || null,
    url: remote.url || mediaUrl(remote.file),
    usageRights: usageRights || remote.rights?.notes || "",
    updatedAt: remote.updatedDate ? String(remote.updatedDate).slice(0, 10) : "",
  };
}

export function mapNews(remote) {
  if (!remote) return null;
  return {
    ...remote,
    status: "published",
    coverImage: mediaUrl(remote.coverImage, fallbackImages.news),
    publishDate: remote.publishedAt ? String(remote.publishedAt).slice(0, 10) : "",
    author: remote.author || "Site officiel de la Faculté des Sciences",
  };
}

export function mapQuestionnaire(remote, fallback = null) {
  if (!remote) return null;
  // The public API omits scoring weights; re-attach the portal's fallback
  // weights positionally (questions and options are both sorted by order).
  const fallbackQuestions = fallback?.questions || [];
  return {
    id: "api-questionnaire",
    title: fallback?.title || {
      fr: "Questionnaire d'aide à l'orientation",
      ar: "استبيان المساعدة على التوجيه",
      en: "Orientation helper questionnaire",
    },
    intro: fallback?.intro || {
      fr: "Répondez à quelques questions pour découvrir les départements et formations qui correspondent à vos centres d'intérêt.",
      ar: "أجب عن بعض الأسئلة لاكتشاف الأقسام والتكوينات التي تناسب اهتماماتك.",
      en: "Answer a few questions to discover the departments and programs that match your interests.",
    },
    questions: (remote.questions || []).map((question, questionIndex) => {
      const fallbackOptions = fallbackQuestions[questionIndex]?.options || [];
      return {
        id: question.id,
        type: question.type,
        question: question.text,
        options: (question.options || []).map((option, optionIndex) => ({
          id: option.id,
          label: option.label,
          weights: fallbackOptions[optionIndex]?.weights || {},
        })),
      };
    }),
  };
}

export function mapFaq(remote) {
  if (!remote) return null;
  const categories = {
    new_students: "newStudents",
    parents: "parents",
    orientation: "orientation",
    practical: "practical",
  };
  return {
    ...remote,
    status: "published",
    category: categories[remote.category] || remote.category,
  };
}
