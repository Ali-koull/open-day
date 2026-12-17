const AuditLog = require("../models/AuditLog");
const logger = require("../config/logger");

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function inferResource(path) {
  const clean = path.replace(/^\/api\/v1\/admin\/?/, "").split("?")[0];
  return clean.split("/")[0] || "admin";
}

function inferAction(method, path) {
  if (path.endsWith("/status")) return "status_change";
  if (method === "POST") return "create";
  if (method === "PUT" || method === "PATCH") return "update";
  if (method === "DELETE") return "delete";
  return method.toLowerCase();
}

function auditTrail(req, res, next) {
  if (SAFE_METHODS.has(req.method) || !req.user) return next();

  res.on("finish", () => {
    if (res.statusCode >= 400) return;
    const custom = req.audit || {};
    const resource = custom.resource || inferResource(req.originalUrl);
    const action = custom.action || inferAction(req.method, req.path);
    const payload = {
      userId: req.user._id,
      action,
      resource,
      resourceId: custom.resourceId ? String(custom.resourceId) : "",
      summary: custom.summary || `${req.method} ${req.originalUrl.split("?")[0]}`,
      meta: custom.meta || {},
    };
    AuditLog.create(payload).catch((error) => {
      logger.warn({ err: error.message }, "Unable to write audit log");
    });
  });

  return next();
}

module.exports = auditTrail;
