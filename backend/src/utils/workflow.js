const ApiError = require("./ApiError");

const STATUSES = ["draft", "pending_review", "published", "archived"];

const ADMIN_TRANSITIONS = {
  draft: ["pending_review", "published", "archived"],
  pending_review: ["draft", "published", "archived"],
  published: ["draft", "archived"],
  archived: ["draft", "published"],
};

const MANAGER_TRANSITIONS = {
  draft: ["pending_review"],
  pending_review: ["draft"],
  published: ["pending_review"],
  archived: [],
};

function assertStatus(status) {
  if (!STATUSES.includes(status)) throw ApiError.badRequest(`Unknown status "${status}".`);
}

function canTransition(user, from, to) {
  if (!STATUSES.includes(from) || !STATUSES.includes(to)) return false;
  if (from === to) return false;
  if (user.role === "admin") return ADMIN_TRANSITIONS[from].includes(to);
  if (user.role === "manager") {
    if (to === "published") return false;
    return MANAGER_TRANSITIONS[from].includes(to);
  }
  return false;
}

function applyTransition(record, user, to, comment = "") {
  assertStatus(to);
  if (!canTransition(user, record.status, to)) {
    throw ApiError.conflict(`Transition ${record.status} -> ${to} is not allowed for your role.`);
  }
  const previous = record.status;
  record.status = to;
  record.updatedBy = user._id;

  if (to === "pending_review") {
    record.review = {
      submittedAt: new Date(),
      reviewedBy: null,
      comment: String(comment || "").slice(0, 1000),
    };
  }
  if (to === "published") {
    if (!record.publishedAt) record.publishedAt = new Date();
    record.review = {
      submittedAt: record.review?.submittedAt || null,
      reviewedBy: user._id,
      comment: String(comment || "").slice(0, 1000),
    };
  }
  if (to === "draft" || to === "archived") {
    record.review = {
      submittedAt: record.review?.submittedAt || null,
      reviewedBy: user._id,
      comment: String(comment || "").slice(0, 1000),
    };
  }
  return previous;
}

module.exports = { STATUSES, ADMIN_TRANSITIONS, MANAGER_TRANSITIONS, canTransition, applyTransition, assertStatus };
