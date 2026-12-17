const ApiError = require("../utils/ApiError");

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function requireRequestedWith(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  const value = req.get("x-requested-with");
  if (value !== "portal") {
    return next(ApiError.forbidden("Missing X-Requested-With header."));
  }
  return next();
}

module.exports = requireRequestedWith;
