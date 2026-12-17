const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { ACCESS_COOKIE } = require("../utils/cookies");

const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.get("authorization") || "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const token = bearer || req.cookies?.[ACCESS_COOKIE];
  if (!token) throw ApiError.unauthenticated();

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_ACCESS_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    throw ApiError.unauthenticated(
      error.name === "TokenExpiredError" ? "Your session has expired." : "Invalid authentication token."
    );
  }

  const user = await User.findById(payload.sub).lean();
  if (!user || !user.active) throw ApiError.unauthenticated("Account unavailable.");

  req.user = {
    _id: user._id,
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    departmentId: user.departmentId || null,
  };
  return next();
});

function authorize(...roles) {
  return function roleGuard(req, res, next) {
    if (!req.user) return next(ApiError.unauthenticated());
    if (!roles.includes(req.user.role)) return next(ApiError.forbidden());
    return next();
  };
}

const requireAdmin = authorize("admin");
const requireManager = authorize("admin", "manager");

module.exports = { authenticate, authorize, requireAdmin, requireManager };
