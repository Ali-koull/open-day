const { z } = require("zod");

const objectId = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid identifier.");

const optionalObjectId = z.union([objectId, z.literal(""), z.null()]).optional();

const localizedString = (max = 5000) =>
  z
    .object({
      fr: z.string().max(max).optional().default(""),
      ar: z.string().max(max).optional().default(""),
      en: z.string().max(max).optional().default(""),
    })
    .default({ fr: "", ar: "", en: "" });

const localizedRequired = (max = 5000) =>
  z.object({
    fr: z.string().trim().min(1, "The French value is required.").max(max),
    ar: z.string().max(max).optional().default(""),
    en: z.string().max(max).optional().default(""),
  });

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must contain lowercase letters, digits and dashes.")
  .max(120);

const optionalSlug = z.union([slug, z.literal("")]).optional();

const optionalUrl = z.union([z.string().trim().url("Invalid URL."), z.literal("")]).optional();

const status = z.enum(["draft", "pending_review", "published", "archived"]);

const statusAction = z.object({
  status,
  comment: z.string().max(1000).optional().default(""),
});

const idParams = z.object({ id: objectId });

const slugParams = z.object({ slug: z.string().trim().min(1).max(120) });

const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(12),
  sort: z.string().max(60).optional(),
  q: z.string().trim().max(120).optional(),
  lang: z.enum(["fr", "ar", "en"]).optional(),
});

const email = z.string().trim().toLowerCase().email("Invalid email address.").max(180);

const time = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must use the HH:mm format.");

const dateOnly = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use the YYYY-MM-DD format.");

const password = z
  .string()
  .min(10, "Password must contain at least 10 characters.")
  .max(128);

module.exports = {
  z,
  objectId,
  optionalObjectId,
  localizedString,
  localizedRequired,
  slug,
  optionalSlug,
  optionalUrl,
  status,
  statusAction,
  idParams,
  slugParams,
  paginationQuery,
  email,
  time,
  dateOnly,
  password,
};
