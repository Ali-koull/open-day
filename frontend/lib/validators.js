import { z } from "zod";

// Every schema is built from the active locale's `messages.validation` map so
// client-side validation errors follow the selected language (fr / ar / en).
function tr(messages, key) {
  return messages?.validation?.[key] || key;
}

export function contactSchema(messages) {
  const v = (key) => tr(messages, key);
  return z.object({
    name: z
      .string()
      .trim()
      .max(120, v("nameTooLong"))
      .optional()
      .or(z.literal("")),
    email: z
      .string()
      .trim()
      .email(v("invalidEmail"))
      .max(180, v("emailTooLong"))
      .optional()
      .or(z.literal("")),
    department: z.string({ error: v("requiredField") }).trim().optional().or(z.literal("")),
    message: z
      .string()
      .trim()
      .min(10, v("messageTooShort"))
      .max(1000, v("messageTooLong")),
    website: z.string({ error: v("requiredField") }).max(0).optional().or(z.literal("")),
  });
}

export function loginSchema(messages) {
  const v = (key) => tr(messages, key);
  return z.object({
    email: z.string({ error: v("requiredField") }).trim().email(v("invalidEmail")),
    password: z.string({ error: v("requiredField") }).min(1, v("passwordRequired")),
  });
}

export function programSchema(messages) {
  const v = (key) => tr(messages, key);
  return z.object({
    titleFr: z.string({ error: v("requiredField") }).trim().min(3, v("titleRange")).max(160, v("titleRange")),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/, v("slugInvalid")),
    department: z.string({ error: v("requiredField") }).min(1, v("departmentRequired")),
    level: z.enum(["licence", "master", "other"], { error: v("invalidOption") }),
    durationFr: z.string({ error: v("requiredField") }).trim().max(80, v("durationTooLong")).optional().or(z.literal("")),
    objectivesFr: z
      .string()
      .trim()
      .max(3000, v("objectivesTooLong"))
      .optional()
      .or(z.literal("")),
    skillsFr: z
      .string()
      .trim()
      .max(3000, v("skillsTooLong"))
      .optional()
      .or(z.literal("")),
    accessConditionsFr: z
      .string()
      .trim()
      .max(3000, v("accessConditionsTooLong"))
      .optional()
      .or(z.literal("")),
    accessUpdated: z.string({ error: v("requiredField") }).optional().or(z.literal("")),
    sourceUrl: z.string({ error: v("requiredField") }).trim().url(v("urlInvalid")).optional().or(z.literal("")),
  });
}

export function departmentSchema(messages) {
  const v = (key) => tr(messages, key);
  return z.object({
    nameFr: z.string({ error: v("requiredField") }).trim().min(3, v("nameRange")).max(120, v("nameRange")),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/, v("slugInvalid")),
    taglineFr: z.string({ error: v("requiredField") }).trim().max(200, v("taglineTooLong")).optional().or(z.literal("")),
    descriptionFr: z
      .string()
      .trim()
      .max(5000, v("descriptionTooLong"))
      .optional()
      .or(z.literal("")),
    accentColor: z
      .string()
      .trim()
      .regex(/^#[0-9a-fA-F]{6}$/, v("hexColorInvalid")),
  });
}

export function facultySchema(messages) {
  const v = (key) => tr(messages, key);
  return z.object({
    nameFr: z.string({ error: v("requiredField") }).trim().min(3, v("nameRequired")).max(160, v("nameRequired")),
    sloganFr: z.string({ error: v("requiredField") }).trim().max(240, v("sloganTooLong")).optional().or(z.literal("")),
    introFr: z.string({ error: v("requiredField") }).trim().max(5000, v("introTooLong")).optional().or(z.literal("")),
    deanMessageFr: z
      .string()
      .trim()
      .max(5000, v("deanMessageTooLong"))
      .optional()
      .or(z.literal("")),
    email: z.string({ error: v("requiredField") }).trim().email(v("invalidEmail")).optional().or(z.literal("")),
    phone: z.string({ error: v("requiredField") }).trim().max(40, v("phoneTooLong")).optional().or(z.literal("")),
    addressFr: z.string({ error: v("requiredField") }).trim().max(300, v("addressTooLong")).optional().or(z.literal("")),
  });
}

export function eventSchema(messages) {
  const v = (key) => tr(messages, key);
  return z.object({
    titleFr: z.string({ error: v("requiredField") }).trim().min(3, v("titleRange")).max(160, v("titleRange")),
    type: z.enum(["conference", "presentation", "visit", "demonstration", "stand"], {
      error: v("invalidOption"),
    }),
    date: z.string({ error: v("requiredField") }).min(1, v("dateRequired")),
    startTime: z.string({ error: v("requiredField") }).min(1, v("startTimeRequired")),
    endTime: z.string({ error: v("requiredField") }).min(1, v("endTimeRequired")),
    locationFr: z.string({ error: v("requiredField") }).trim().max(160, v("locationTooLong")).optional().or(z.literal("")),
    department: z.string({ error: v("requiredField") }).optional().or(z.literal("")),
    descriptionFr: z
      .string()
      .trim()
      .max(2000, v("eventDescriptionTooLong"))
      .optional()
      .or(z.literal("")),
    featured: z.boolean().optional(),
  });
}

export function faqSchema(messages) {
  const v = (key) => tr(messages, key);
  return z.object({
    questionFr: z.string({ error: v("requiredField") }).trim().min(5, v("questionRequired")).max(300, v("questionRequired")),
    answerFr: z.string({ error: v("requiredField") }).trim().min(5, v("answerRequired")).max(3000, v("answerRequired")),
    category: z.enum(["newStudents", "parents", "orientation", "practical"], {
      error: v("invalidOption"),
    }),
    order: z.coerce
      .number({ error: v("orderRange") })
      .int(v("orderRange"))
      .min(0, v("orderRange"))
      .max(999, v("orderRange")),
  });
}

export function newsSchema(messages) {
  const v = (key) => tr(messages, key);
  return z.object({
    titleFr: z.string({ error: v("requiredField") }).trim().min(3, v("newsTitleRequired")).max(180, v("newsTitleRequired")),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/, v("slugInvalid")),
    summaryFr: z.string({ error: v("requiredField") }).trim().max(400, v("summaryTooLong")).optional().or(z.literal("")),
    bodyFr: z.string({ error: v("requiredField") }).trim().max(20000, v("bodyTooLong")).optional().or(z.literal("")),
    publishDate: z.string({ error: v("requiredField") }).optional().or(z.literal("")),
  });
}

export function userSchema(messages) {
  const v = (key) => tr(messages, key);
  return z.object({
    name: z.string({ error: v("requiredField") }).trim().min(2, v("userNameTooShort")),
    email: z.string({ error: v("requiredField") }).trim().email(v("invalidEmail")),
    role: z.enum(["admin", "manager"], { error: v("invalidOption") }),
    department: z.string({ error: v("requiredField") }).optional().or(z.literal("")),
  });
}

export function profileSchema(messages) {
  const v = (key) => tr(messages, key);
  return z
    .object({
      currentPassword: z.string({ error: v("requiredField") }).min(1, v("currentPasswordRequired")),
      newPassword: z.string({ error: v("requiredField") }).min(8, v("newPasswordTooShort")),
      confirmPassword: z.string({ error: v("requiredField") }).min(8, v("confirmPasswordRequired")),
    })
    .refine((values) => values.newPassword === values.confirmPassword, {
      path: ["confirmPassword"],
      message: v("passwordsMismatch"),
    });
}

export function flattenZodErrors(error) {
  const details = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!details[key]) details[key] = issue.message;
  }
  return details;
}
