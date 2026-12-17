const env = require("../config/env");
const logger = require("../config/logger");

async function postTag(tag) {
  const response = await fetch(env.FRONTEND_REVALIDATE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-revalidate-secret": env.REVALIDATE_SECRET,
      "X-Requested-With": "portal",
    },
    body: JSON.stringify({ tag }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    logger.warn({ tag, status: response.status }, "Frontend revalidation failed");
  }
}

async function revalidate(tags) {
  if (!env.FRONTEND_REVALIDATE_URL || !env.REVALIDATE_SECRET) return false;
  const list = [...new Set((Array.isArray(tags) ? tags : [tags]).filter(Boolean))];
  if (!list.length) return false;
  try {
    await Promise.all(list.map(postTag));
    return true;
  } catch (error) {
    logger.warn({ err: error.message }, "Frontend revalidation request failed");
    return false;
  }
}

module.exports = { revalidate };
