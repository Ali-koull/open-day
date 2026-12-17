const ApiError = require("./ApiError");

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;

function parsePagination(query = {}, { allowedSort = ["-createdAt"], defaultSort = "-createdAt" } = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number.parseInt(query.limit, 10) || DEFAULT_LIMIT));

  let sort = defaultSort;
  const requested = typeof query.sort === "string" ? query.sort.trim() : "";
  if (requested) {
    const field = requested.replace(/^-/, "");
    if (!allowedSort.includes(field) && !allowedSort.includes(requested)) {
      throw ApiError.badRequest(`Sorting by "${field}" is not allowed.`);
    }
    sort = requested;
  }

  return { page, limit, skip: (page - 1) * limit, sort };
}

function buildMeta(total, page, limit) {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

module.exports = { parsePagination, buildMeta, DEFAULT_LIMIT, MAX_LIMIT };
