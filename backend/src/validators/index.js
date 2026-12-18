const { z } = require("zod");
const c = require("./common");

const emptyToNull = (value) => (value === "" ? null : value);

const facultyUpdate = z.object({
  name: c.localizedRequired(200).optional(),
  presentation: c.localizedString(10000).optional(),
  deanMessage: c.localizedString(10000).optional(),
  slogan: c.localizedString(500).optional(),
  studentLife: c.localizedString(10000).optional(),
  logo: c.optionalObjectId,
  heroImage: c.optionalObjectId,
  buildingImage: c.optionalObjectId,
  infrastructures: z
    .array(
      z.object({
        title: c.localizedString(200).optional(),
        description: c.localizedString(2000).optional(),
        image: c.optionalObjectId,
      })
    )
    .max(30)
    .optional(),
  contacts: z
    .object({
      phone: z.string().trim().max(40).optional(),
      email: c.email.or(z.literal("")).optional(),
      address: c.localizedString(500).optional(),
    })
    .partial()
    .optional(),
  access: z
    .object({
      directions: c.localizedString(3000).optional(),
      transport: c.localizedString(3000).optional(),
      parking: c.localizedString(3000).optional(),
      mapUrl: c.optionalUrl,
    })
    .partial()
    .optional(),
  socialLinks: z
    .array(
      z.object({
        platform: z.string().trim().min(1).max(40),
        url: z.string().trim().url("Invalid URL.").max(500),
      })
    )
    .max(20)
    .optional(),
  publicUrl: c.optionalUrl,
});

const facultySave = facultyUpdate;

const departmentBase = z.object({
  name: c.localizedRequired(200),
  slug: c.slug,
  tagline: c.localizedString(500).optional(),
  description: c.localizedString(5000).optional(),
  studyOrganization: c.localizedString(5000).optional(),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid color.").optional().default("#1D4ED8"),
  coverImage: c.optionalObjectId,
  cardImage: c.optionalObjectId,
  domains: z.array(c.localizedString(300)).max(50).optional(),
  skills: z.array(c.localizedString(300)).max(50).optional(),
  activities: z
    .array(
      z.object({
        type: z.enum(["lab", "project", "club"]),
        title: c.localizedString(200).optional(),
        description: c.localizedString(2000).optional(),
      })
    )
    .max(50)
    .optional(),
  contacts: z
    .object({
      email: c.email.or(z.literal("")).optional(),
      phone: z.string().trim().max(40).optional(),
      location: z.string().trim().max(200).optional(),
    })
    .partial()
    .optional(),
  managerId: c.optionalObjectId,
  order: z.coerce.number().int().min(1).max(8),
});

const departmentCreate = departmentBase;
const departmentUpdate = departmentBase.partial();

const programBase = z.object({
  title: c.localizedRequired(300),
  slug: c.slug,
  department: c.objectId,
  level: z.enum(["licence", "master", "other"]),
  objectives: c.localizedString(5000).optional(),
  accessConditions: c.localizedString(5000).optional(),
  outline: c.localizedString(20000).optional(),
  furtherStudies: c.localizedString(5000).optional(),
  duration: z
    .object({
      value: z.coerce.number().int().min(1).max(12).optional().default(3),
      unit: z.enum(["semesters", "years"]).optional().default("years"),
    })
    .optional(),
  skills: z.array(c.localizedString(300)).max(50).optional(),
  accessConditionsUpdatedAt: z.coerce.date().optional().nullable(),
  officialSourceUrl: c.optionalUrl,
  careers: z.array(c.objectId).max(50).optional(),
  tags: z.array(z.string().trim().max(40)).max(30).optional(),
});

const programCreate = programBase;
const programUpdate = programBase.partial();

const careerBase = z.object({
  title: c.localizedRequired(200),
  sector: c.localizedRequired(200),
  description: c.localizedString(10000).optional(),
  furtherStudies: c.localizedString(5000).optional(),
  departments: z.array(c.objectId).max(8).optional(),
});

const careerCreate = careerBase;
const careerUpdate = careerBase.partial();

const eventBase = z.object({
  title: c.localizedRequired(300),
  description: c.localizedString(10000).optional(),
  location: c.localizedRequired(300),
  stand: c.localizedString(200).optional(),
  type: z.enum(["conference", "presentation", "visit", "demonstration", "other"]),
  date: z.coerce.date(),
  startTime: c.time,
  endTime: c.time,
  department: c.optionalObjectId,
  featured: z.coerce.boolean().optional().default(false),
});

const eventCreate = eventBase.refine((data) => data.endTime > data.startTime, {
  message: "The end time must be after the start time.",
  path: ["endTime"],
});

const eventUpdate = eventBase
  .partial()
  .refine((data) => !data.startTime || !data.endTime || data.endTime > data.startTime, {
    message: "The end time must be after the start time.",
    path: ["endTime"],
  });

const resourceBase = z.object({
  title: c.localizedRequired(300),
  type: z.enum(["pdf", "video", "link", "gallery"]),
  file: c.optionalObjectId,
  url: c.optionalUrl,
  department: c.optionalObjectId,
  rights: z
    .object({
      holder: z.string().trim().max(200).optional().default(""),
      license: z.string().trim().max(120).optional().default(""),
      notes: z.string().trim().max(500).optional().default(""),
    })
    .optional(),
  updatedDate: z.coerce.date().optional(),
});

const resourceCreate = resourceBase.refine((data) => Boolean(data.file || data.url), {
  message: "A file or a URL is required.",
  path: ["file"],
});
const resourceUpdate = resourceBase.partial();

const faqBase = z.object({
  question: c.localizedRequired(500),
  answer: c.localizedRequired(10000),
  category: z.enum(["new_students", "parents", "orientation", "practical"]),
  order: z.coerce.number().int().min(0).max(9999).optional().default(0),
});

const faqCreate = faqBase;
const faqUpdate = faqBase.partial();

const newsBase = z.object({
  title: c.localizedRequired(300),
  slug: c.slug,
  summary: c.localizedRequired(1000),
  body: c.localizedRequired(50000),
  coverImage: c.optionalObjectId,
});

const newsCreate = newsBase;
const newsUpdate = newsBase.partial();

const mediaUpdate = z.object({
  alt: c.localizedString(300).optional(),
  rights: z
    .object({
      holder: z.string().trim().max(200).optional().default(""),
      license: z.string().trim().max(120).optional().default(""),
    })
    .optional(),
});

const weight = z.object({
  department: c.objectId,
  tag: z.string().trim().max(60).optional().default(""),
  points: z.coerce.number().min(0).max(100).optional().default(1),
});

const questionOption = z.object({
  _id: c.optionalObjectId,
  label: c.localizedRequired(300),
  weights: z.array(weight).max(30).optional().default([]),
});

const questionBase = z.object({
  text: c.localizedRequired(500),
  type: z.enum(["single", "multiple"]).optional().default("single"),
  options: z.array(questionOption).min(1).max(30),
  order: z.coerce.number().int().min(0).max(9999).optional().default(0),
  active: z.coerce.boolean().optional().default(true),
});

const questionCreate = questionBase;
const questionUpdate = questionBase.partial();

const reorder = z.object({
  ids: z.array(c.objectId).min(1).max(200),
});

const messageUpdate = z.object({
  status: z.enum(["new", "read", "answered"]),
});

const userCreate = z.object({
  name: z.string().trim().min(2).max(120),
  email: c.email,
  role: z.enum(["admin", "manager"]),
  departmentId: c.optionalObjectId,
  password: c.password.optional(),
});

const userUpdate = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(["admin", "manager"]).optional(),
  departmentId: c.optionalObjectId,
});

const userStatus = z.object({ active: z.coerce.boolean() });

const login = z.object({
  email: c.email,
  password: z.string().min(1).max(128),
});

const refresh = z.object({ refreshToken: z.string().min(20).optional() });

const changePassword = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: c.password,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "The new password must be different.",
    path: ["newPassword"],
  });

const forgotPassword = z.object({ email: c.email });

const resetPassword = z.object({
  token: z.string().min(20).max(200),
  newPassword: c.password,
});

const contact = z.object({
  name: z.string().trim().max(80).optional().default(""),
  email: z.union([c.email, z.literal("")]).optional().default(""),
  departmentId: c.optionalObjectId,
  message: z.string().trim().min(10).max(1000),
  website: z.string().max(200).optional().default(""),
});

const orientationAnswer = z.object({
  questionId: c.objectId.optional(),
  question: c.objectId.optional(),
  optionIds: z.array(z.string().min(1).max(40)).min(1).max(20).optional(),
  options: z.array(z.string().min(1).max(40)).min(1).max(20).optional(),
});

const orientationSubmit = z.object({
  answers: z.array(orientationAnswer).max(50).optional().default([]),
});

const pageview = z.object({
  path: z.string().trim().min(1).max(300),
  locale: z.enum(["fr", "ar", "en"]).optional().default("fr"),
  device: z.enum(["mobile", "tablet", "desktop", "other"]).optional().default("other"),
});

const profileUpdate = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: c.email.optional(),
});

const qrQuery = z.object({
  format: z.enum(["png", "svg"]).optional().default("png"),
  size: z.coerce.number().int().min(128).max(1024).optional().default(512),
  src: z.string().max(40).optional(),
});

const publicListQuery = c.paginationQuery.extend({
  department: z.string().trim().max(120).optional(),
  level: z.enum(["licence", "master", "other"]).optional(),
  type: z.string().max(40).optional(),
  category: z.string().max(40).optional(),
  day: c.dateOnly.optional(),
  featured: z.enum(["true", "false"]).optional(),
});

const adminListQuery = c.paginationQuery.extend({
  status: c.status.optional(),
  department: c.optionalObjectId,
  level: z.enum(["licence", "master", "other"]).optional(),
  type: z.string().max(40).optional(),
  category: z.string().max(40).optional(),
});

const statsQuery = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

const timeseriesQuery = statsQuery.extend({
  metric: z.enum(["pageview", "orientation_completed", "qr_scan", "download"]).optional().default("pageview"),
  interval: z.enum(["day", "week"]).optional().default("day"),
});

const pagesQuery = statsQuery.extend({
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

const breakdownQuery = statsQuery.extend({
  by: z.enum(["device", "locale", "department"]).optional().default("device"),
});

const messageQuery = c.paginationQuery.extend({
  status: z.enum(["new", "read", "answered"]).optional(),
  department: c.optionalObjectId,
});

const userQuery = c.paginationQuery.extend({
  role: z.enum(["admin", "manager"]).optional(),
  active: z.enum(["true", "false"]).optional(),
});

const mediaQuery = c.paginationQuery;

const auditQuery = c.paginationQuery.extend({
  userId: c.objectId.optional(),
  action: z.string().max(60).optional(),
  resource: z.string().max(60).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

const compareQuery = z.object({
  slugs: z
    .string()
    .trim()
    .min(1)
    .transform((value) => value.split(",").map((slug) => slug.trim()).filter(Boolean))
    .refine((slugs) => slugs.length >= 2 && slugs.length <= 3, "Compare two or three programs."),
  lang: z.enum(["fr", "ar", "en"]).optional(),
});

module.exports = {
  facultyUpdate,
  facultySave,
  departmentCreate,
  departmentUpdate,
  programCreate,
  programUpdate,
  careerCreate,
  careerUpdate,
  eventCreate,
  eventUpdate,
  resourceCreate,
  resourceUpdate,
  faqCreate,
  faqUpdate,
  newsCreate,
  newsUpdate,
  mediaUpdate,
  questionCreate,
  questionUpdate,
  reorder,
  messageUpdate,
  userCreate,
  userUpdate,
  userStatus,
  login,
  refresh,
  changePassword,
  forgotPassword,
  resetPassword,
  contact,
  orientationSubmit,
  pageview,
  profileUpdate,
  qrQuery,
  publicListQuery,
  adminListQuery,
  statsQuery,
  timeseriesQuery,
  pagesQuery,
  breakdownQuery,
  messageQuery,
  userQuery,
  mediaQuery,
  auditQuery,
  compareQuery,
  emptyToNull,
};
