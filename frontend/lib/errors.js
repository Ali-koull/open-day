import { t } from "@/lib/i18n";

// Maps API error codes/messages (backend responds in English) to localized
// user-facing messages. Unknown errors fall back to the generic localized text.
const codeKeys = {
  network_error: "errors.network",
  session_expired: "errors.sessionExpired",
  UNAUTHENTICATED: "errors.sessionExpired",
  FORBIDDEN: "errors.forbidden",
  NOT_FOUND: "errors.notFound",
  CONFLICT: "errors.conflict",
  VALIDATION_ERROR: "errors.validation",
  PUBLISH_REQUIREMENTS: "errors.publishRequirements",
  QUESTIONNAIRE_EMPTY: "errors.questionnaireEmpty",
  HAS_DEPENDENCIES: "errors.hasDependencies",
  UNSUPPORTED_MEDIA: "errors.unsupportedMedia",
  FILE_TOO_LARGE: "errors.fileTooLarge",
  SERVER_ERROR: "errors.server",
};

const messageKeys = {
  "Network unavailable": "errors.network",
  "Session expired": "errors.sessionExpired",
  "Session unavailable.": "errors.sessionExpired",
  "Invalid email or password.": "errors.invalidCredentials",
  "Account unavailable.": "errors.accountUnavailable",
  "Invalid or expired token.": "errors.sessionExpired",
  "Invalid refresh token.": "errors.sessionExpired",
  "Refresh token expired.": "errors.sessionExpired",
  "Refresh token already used. Please sign in again.": "errors.sessionExpired",
  "Missing refresh token.": "errors.sessionExpired",
  "The current password is incorrect.": "errors.currentPassword",
  "A department is required.": "errors.departmentRequired",
  "A department is required for a manager account.": "errors.managerDepartmentRequired",
  "A department manager must belong to a department.": "errors.managerDepartmentRequired",
  "Only administrators can manage users.": "errors.adminOnly",
  "Only administrators can create departments.": "errors.adminOnly",
  "Only administrators can manage this content.": "errors.adminOnly",
  "You can only edit your own uploads.": "errors.forbidden",
  "You can only manage content for your own department.": "errors.forbidden",
  "You can only manage messages for your own department.": "errors.forbidden",
  "You cannot deactivate your own account.": "errors.cannotDeactivateSelf",
  "At least one active administrator is required.": "errors.lastAdmin",
  "An account already uses this email address.": "errors.emailInUse",
  "This email address is already in use.": "errors.emailInUse",
  "This slug is already used.": "errors.slugInUse",
  "A record with this value already exists.": "errors.duplicate",
  "The selected department does not exist.": "errors.departmentNotFound",
  "The selected media does not exist.": "errors.mediaNotFound",
  "A file or a URL is required.": "errors.fileOrUrlRequired",
  "No file uploaded.": "errors.fileRequired",
  "The file is not a valid image.": "errors.invalidImage",
  "Only JPEG, PNG and WebP images are allowed.": "errors.invalidImage",
  "Only JPEG, PNG, WebP images and PDF files are allowed.": "errors.invalidMedia",
  "This reset link is invalid or has expired.": "errors.sessionExpired",
  "Only PDF documents are allowed.": "errors.pdfOnly",
  "The files endpoint accepts PDF documents only.": "errors.pdfOnly",
  "The media endpoint accepts images only.": "errors.invalidImage",
  "Unknown content type.": "errors.unsupportedMedia",
  "Faculty information is not published yet.": "errors.facultyNotPublished",
  "The faculty already has eight departments.": "errors.departmentLimit",
  "A validation error occurred.": "errors.validation",
  "The submitted data is invalid.": "errors.validation",
  "A question was answered more than once.": "errors.answerDuplicate",
  "An answer refers to an unknown or inactive question.": "errors.answerInvalid",
  "A scoring weight references an unknown department.": "errors.scoringDepartmentUnknown",
  "One or more careers do not exist.": "errors.careerNotFound",
  "One or more departments do not exist.": "errors.departmentNotFound",
  "One or more programs are not available.": "errors.programNotFound",
  "Nothing to update.": "errors.nothingToUpdate",
  "The French name is required.": "errors.frenchRequired",
  "French alternative text is required.": "errors.frenchRequired",
  "endTime must be after startTime.": "errors.endTimeAfterStart",
  "Compare at least two programs.": "errors.compareMin",
  "Unsupported collection.": "errors.unsupportedCollection",
  "This content cannot be published yet.": "errors.publishRequirements",
  "The orientation questionnaire is not available yet.": "errors.questionnaireEmpty",
  "The request body is not valid JSON.": "errors.server",
  "The request body is too large.": "errors.fileTooLarge",
  "Missing X-Requested-With header.": "errors.server",
  "Unknown status": "errors.validation",
};

function patternKey(raw) {
  if (/^The file exceeds \d+ MB\.$/.test(raw)) return "errors.fileTooLarge";
  if (/^Transition /.test(raw)) return "errors.transitionNotAllowed";
  if (/^Invalid value for /.test(raw)) return "errors.validation";
  if (/^Route /.test(raw)) return "errors.notFound";
  if (/^(Unknown status|Sorting by|Question )/.test(raw)) return "errors.validation";
  return "";
}

export function apiErrorMessage(messages, error, fallbackKey = "common.error") {
  if (!error) return t(messages, fallbackKey);
  const code = typeof error === "object" ? error.code : "";
  if (code && codeKeys[code]) return t(messages, codeKeys[code]);

  const raw = typeof error === "string" ? error : error?.message || "";
  if (!raw) return t(messages, fallbackKey);
  if (messageKeys[raw]) return t(messages, messageKeys[raw]);

  const pattern = patternKey(raw);
  if (pattern) return t(messages, pattern);

  // Backend details may already be localized (e.g. Arabic validation text).
  if (/[\u0600-\u06FF]/.test(raw)) return raw;

  // Never surface raw English backend/server messages in the UI.
  return t(messages, fallbackKey);
}
