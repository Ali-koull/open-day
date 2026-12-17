const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
const AuditLog = require("../models/AuditLog");
const ApiError = require("../utils/ApiError");
const { sha256, randomToken } = require("../utils/crypto");
const { parseDuration } = require("../utils/duration");
const { sendPasswordReset } = require("./mail.service");

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const RESET_TTL_MS = 60 * 60 * 1000;

function publicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    departmentId: user.departmentId || null,
  };
}

function signAccessToken(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role, departmentId: user.departmentId ? String(user.departmentId) : null },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.ACCESS_TOKEN_TTL, algorithm: "HS256", issuer: "portail-jpo" }
  );
}

async function createRefreshToken(user, userAgent = "") {
  const raw = randomToken();
  const ttlMs = parseDuration(env.REFRESH_TOKEN_TTL, 7 * 24 * 60 * 60 * 1000);
  await RefreshToken.create({
    userId: user._id,
    tokenHash: sha256(raw),
    expiresAt: new Date(Date.now() + ttlMs),
    userAgent: String(userAgent || "").slice(0, 300),
  });
  return { refreshToken: raw, refreshMaxAgeMs: ttlMs };
}

async function issueSession(user, userAgent) {
  const accessMaxAgeMs = parseDuration(env.ACCESS_TOKEN_TTL, 15 * 60 * 1000);
  const refresh = await createRefreshToken(user, userAgent);
  return {
    accessToken: signAccessToken(user),
    accessMaxAgeMs,
    ...refresh,
    user: publicUser(user),
  };
}

function auditAuth(action, user, summary, extra = {}) {
  return AuditLog.create({
    userId: user?._id || null,
    action,
    resource: "auth",
    resourceId: user ? String(user._id) : "",
    summary,
    meta: { email: extra.email || user?.email || "", success: extra.success !== false },
  }).catch(() => {});
}

async function login(email, password, req) {
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !user.active) {
    auditAuth("login", user, `Failed login for ${email}`, { email, success: false });
    throw ApiError.unauthenticated("Invalid email or password.");
  }

  if (user.lockUntil && user.lockUntil > new Date()) {
    auditAuth("login", user, "Login attempt on locked account", { success: false });
    throw ApiError.unauthenticated("Invalid email or password.");
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    user.failedLoginCount += 1;
    if (user.failedLoginCount >= MAX_FAILED_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
      user.failedLoginCount = 0;
    }
    await user.save();
    auditAuth("login", user, "Invalid password", { success: false });
    throw ApiError.unauthenticated("Invalid email or password.");
  }

  user.failedLoginCount = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();
  await user.save();

  const session = await issueSession(user, req.get("user-agent"));
  auditAuth("login", user, "Successful login");
  return session;
}

async function rotateRefresh(rawToken, req) {
  if (!rawToken) throw ApiError.unauthenticated("Missing refresh token.");
  const tokenHash = sha256(rawToken);
  const stored = await RefreshToken.findOne({ tokenHash });
  if (!stored) throw ApiError.unauthenticated("Invalid refresh token.");

  if (stored.revokedAt) {
    await RefreshToken.updateMany({ userId: stored.userId, revokedAt: null }, { $set: { revokedAt: new Date() } });
    throw ApiError.unauthenticated("Refresh token already used. Please sign in again.");
  }

  if (stored.expiresAt <= new Date()) {
    stored.revokedAt = new Date();
    await stored.save();
    throw ApiError.unauthenticated("Refresh token expired.");
  }

  const user = await User.findById(stored.userId);
  if (!user || !user.active) throw ApiError.unauthenticated("Account unavailable.");

  const refresh = await createRefreshToken(user, req.get("user-agent"));
  stored.revokedAt = new Date();
  await stored.save();

  return {
    accessToken: signAccessToken(user),
    accessMaxAgeMs: parseDuration(env.ACCESS_TOKEN_TTL, 15 * 60 * 1000),
    ...refresh,
    user: publicUser(user),
  };
}

async function logout(rawRefresh, req) {
  if (rawRefresh) {
    await RefreshToken.updateOne({ tokenHash: sha256(rawRefresh), revokedAt: null }, { $set: { revokedAt: new Date() } });
  }
  if (req.user) auditAuth("logout", req.user, "Logout");
}

async function revokeAllForUser(userId, exceptHash = null) {
  const filter = { userId, revokedAt: null };
  if (exceptHash) filter.tokenHash = { $ne: exceptHash };
  await RefreshToken.updateMany(filter, { $set: { revokedAt: new Date() } });
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user || !user.active) throw ApiError.unauthenticated();
  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) throw ApiError.badRequest("The current password is incorrect.");
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.passwordChangedAt = new Date();
  await user.save();
  await revokeAllForUser(user._id);
  return { message: "Password updated. Please sign in again." };
}

async function forgotPassword(email) {
  const user = await User.findOne({ email, active: true });
  if (user) {
    const token = randomToken();
    user.resetTokenHash = sha256(token);
    user.resetTokenExpires = new Date(Date.now() + RESET_TTL_MS);
    await user.save();
    const base = env.CLIENT_URL.replace(/\/$/, "");
    const url = `${base}/fr/admin/reset-password?token=${encodeURIComponent(token)}`;
    await sendPasswordReset(user.email, url);
  }
  return { message: "If the account exists, a reset email has been sent." };
}

async function resetPassword(token, newPassword) {
  const user = await User.findOne({
    resetTokenHash: sha256(token),
    resetTokenExpires: { $gt: new Date() },
    active: true,
  }).select("+passwordHash");
  if (!user) throw ApiError.badRequest("This reset link is invalid or has expired.");
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.passwordChangedAt = new Date();
  user.resetTokenHash = null;
  user.resetTokenExpires = null;
  user.failedLoginCount = 0;
  user.lockUntil = null;
  await user.save();
  await revokeAllForUser(user._id);
  return { message: "Your password has been reset. You can now sign in." };
}

async function updateProfile(userId, payload) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.unauthenticated();
  if (payload.name) user.name = payload.name;
  if (payload.email && payload.email !== user.email) {
    const exists = await User.exists({ email: payload.email, _id: { $ne: user._id } });
    if (exists) throw ApiError.conflict("This email address is already in use.");
    user.email = payload.email;
  }
  await user.save();
  return publicUser(user);
}

async function cleanupExpired() {
  const result = await RefreshToken.deleteMany({
    $or: [{ expiresAt: { $lt: new Date() } }, { revokedAt: { $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }],
  });
  await User.updateMany(
    { resetTokenExpires: { $lt: new Date() } },
    { $set: { resetTokenHash: null, resetTokenExpires: null } }
  );
  return result.deletedCount || 0;
}

module.exports = {
  publicUser,
  login,
  rotateRefresh,
  logout,
  changePassword,
  forgotPassword,
  resetPassword,
  updateProfile,
  revokeAllForUser,
  cleanupExpired,
  MAX_FAILED_ATTEMPTS,
};
