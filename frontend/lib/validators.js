import { z } from "zod";

function textField(min, max, message) {
  return z
    .string()
    .trim()
    .min(min, message)
    .max(max, message);
}

export const contactSchema = z.object({
  name: z.string().trim().max(120, "Nom trop long.").optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Adresse e-mail invalide.")
    .max(180)
    .optional()
    .or(z.literal("")),
  department: z.string().trim().optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Le message doit contenir au moins 10 caractères.")
    .max(1000, "Le message ne doit pas dépasser 1000 caractères."),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Adresse e-mail invalide."),
  password: z.string().min(1, "Le mot de passe est obligatoire."),
});

export const programSchema = z.object({
  titleFr: textField(3, 160, "Le titre doit contenir entre 3 et 160 caractères."),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Le slug ne peut contenir que des minuscules, chiffres et tirets."),
  department: z.string().min(1, "Choisissez un département."),
  level: z.enum(["licence", "master", "other"]),
  durationFr: z.string().trim().max(80).optional().or(z.literal("")),
  objectivesFr: z.string().trim().max(3000).optional().or(z.literal("")),
  skillsFr: z.string().trim().max(3000).optional().or(z.literal("")),
  accessConditionsFr: z.string().trim().max(3000).optional().or(z.literal("")),
  accessUpdated: z.string().optional().or(z.literal("")),
  sourceUrl: z.string().trim().url("URL invalide.").optional().or(z.literal("")),
});

export const departmentSchema = z.object({
  nameFr: textField(3, 120, "Le nom doit contenir entre 3 et 120 caractères."),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Le slug ne peut contenir que des minuscules, chiffres et tirets."),
  taglineFr: z.string().trim().max(200).optional().or(z.literal("")),
  descriptionFr: z.string().trim().max(5000).optional().or(z.literal("")),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Couleur hexadécimale attendue (#rrggbb)."),
});

export const facultySchema = z.object({
  nameFr: textField(3, 160, "Le nom est obligatoire."),
  sloganFr: z.string().trim().max(240).optional().or(z.literal("")),
  introFr: z.string().trim().max(5000).optional().or(z.literal("")),
  deanMessageFr: z.string().trim().max(5000).optional().or(z.literal("")),
  email: z.string().trim().email("Adresse e-mail invalide.").optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  addressFr: z.string().trim().max(300).optional().or(z.literal("")),
});

export const eventSchema = z.object({
  titleFr: textField(3, 160, "Le titre doit contenir entre 3 et 160 caractères."),
  type: z.enum(["conference", "presentation", "visit", "demonstration", "stand"]),
  date: z.string().min(1, "La date est obligatoire."),
  startTime: z.string().min(1, "L'heure de début est obligatoire."),
  endTime: z.string().min(1, "L'heure de fin est obligatoire."),
  locationFr: z.string().trim().max(160).optional().or(z.literal("")),
  department: z.string().optional().or(z.literal("")),
  descriptionFr: z.string().trim().max(2000).optional().or(z.literal("")),
  featured: z.boolean().optional(),
});

export const faqSchema = z.object({
  questionFr: textField(5, 300, "La question est obligatoire."),
  answerFr: textField(5, 3000, "La réponse est obligatoire."),
  category: z.enum(["newStudents", "parents", "orientation", "practical"]),
  order: z.coerce.number().int().min(0).max(999),
});

export const newsSchema = z.object({
  titleFr: textField(3, 180, "Le titre est obligatoire."),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Le slug ne peut contenir que des minuscules, chiffres et tirets."),
  summaryFr: z.string().trim().max(400).optional().or(z.literal("")),
  bodyFr: z.string().trim().max(20000).optional().or(z.literal("")),
  publishDate: z.string().optional().or(z.literal("")),
});

export const userSchema = z.object({
  name: z.string().trim().min(2, "Le nom est obligatoire."),
  email: z.string().trim().email("Adresse e-mail invalide."),
  role: z.enum(["admin", "manager"]),
  department: z.string().optional().or(z.literal("")),
});

export const profileSchema = z
  .object({
    currentPassword: z.string().min(1, "Le mot de passe actuel est obligatoire."),
    newPassword: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères."),
    confirmPassword: z.string().min(8, "Confirmez le nouveau mot de passe."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas.",
  });

export function flattenZodErrors(error) {
  const details = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!details[key]) details[key] = issue.message;
  }
  return details;
}
