import { API_URL } from "@/lib/api";

const origin = (() => {
  try {
    return new URL(API_URL).origin;
  } catch {
    return "";
  }
})();

const fallbackImages = {
  department: "/images/dept-informatique.svg",
  news: "/images/hero.svg",
  faculty: "/images/building.svg",
};

export function mediaUrl(value, fallback = "") {
  if (!value) return fallback;
  const url = typeof value === "string" ? value : value.url;
  if (!url) return fallback;
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:")) return url;
  return `${origin}${url.startsWith("/") ? url : `/${url}`}`;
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
  const unit = duration.unit === "semesters" ? (duration.value === 1 ? "semester" : "semesters") : duration.value === 1 ? "year" : "years";
  return `${duration.value} ${unit}`;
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
    logo: mediaUrl(remote.logo, "/images/logo.svg"),
    heroImage: mediaUrl(remote.heroImage, "/images/hero.svg"),
    buildingImage: mediaUrl(remote.buildingImage, fallbackImages.faculty),
    infrastructures: (remote.infrastructures || [])
      .map((item) => item.description || item.title)
      .filter(Boolean)
      .join(" "),
    social: (remote.socialLinks || []).map((link) => ({
      label: link.platform,
      url: link.url,
      icon: String(link.platform || "").toLowerCase(),
    })),
  };
}

export function mapDepartment(remote) {
  if (!remote) return null;
  const activities = remote.activities || [];
  return {
    ...remote,
    status: "published",
    cardImage: mediaUrl(remote.cardImage, fallbackImages.department),
    coverImage: mediaUrl(remote.coverImage, fallbackImages.department),
    organization: remote.studyOrganization || "",
    labs: activities.filter((item) => item.type === "lab").map((item) => item.title),
    activities: activities.filter((item) => item.type !== "lab").map((item) => item.title),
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
  return {
    ...remote,
    status: "published",
    department: remote.department?.slug || remote.department || null,
    url: remote.url || mediaUrl(remote.file),
    usageRights: remote.rights?.holder || remote.rights?.license || "",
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
  };
}

export function mapQuestionnaire(remote) {
  if (!remote) return null;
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
    questions: (remote.questions || []).map((question) => ({
      id: question.id,
      type: question.type,
      question: question.text,
      options: (question.options || []).map((option) => ({
        id: option.id,
        label: option.label,
        weights: {},
      })),
    })),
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
