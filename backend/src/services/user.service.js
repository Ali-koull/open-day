const bcrypt = require("bcryptjs");
const env = require("../config/env");
const User = require("../models/User");
const Department = require("../models/Department");
const RefreshToken = require("../models/RefreshToken");
const ApiError = require("../utils/ApiError");
const { buildMeta } = require("../utils/pagination");
const { randomToken, sha256 } = require("../utils/crypto");
const { sendPasswordReset } = require("./mail.service");

function safe(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    departmentId: user.departmentId || null,
    active: user.active,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function listUsers(query) {
  const filter = {};
  if (query.role) filter.role = query.role;
  if (query.active) filter.active = query.active === "true";
  if (query.q) {
    const escaped = String(query.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ name: new RegExp(escaped, "i") }, { email: new RegExp(escaped, "i") }];
  }
  const [items, total] = await Promise.all([
    User.find(filter)
      .sort("-createdAt")
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .populate("departmentId", "name slug")
      .lean(),
    User.countDocuments(filter),
  ]);
  return { items: items.map(safe), meta: buildMeta(total, query.page, query.limit) };
}

async function getUser(id) {
  const user = await User.findById(id).populate("departmentId", "name slug").lean();
  if (!user) throw ApiError.notFound();
  return safe(user);
}

async function assertDepartment(departmentId) {
  if (!departmentId) throw ApiError.badRequest("A department is required for a manager account.");
  const exists = await Department.exists({ _id: departmentId });
  if (!exists) throw ApiError.badRequest("The selected department does not exist.");
}

function resetUrl(token) {
  const origin = env.CLIENT_URL.split(",")[0].trim().replace(/\/$/, "");
  return `${origin}/fr/admin/reset-password?token=${encodeURIComponent(token)}`;
}

async function sendInvitation(user) {
  const token = randomToken();
  user.resetTokenHash = sha256(token);
  user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();
  await sendPasswordReset(user.email, resetUrl(token));
}

async function createUser(payload) {
  const exists = await User.exists({ email: payload.email });
  if (exists) throw ApiError.conflict("An account already uses this email address.");
  if (payload.role === "manager") await assertDepartment(payload.departmentId);
  const passwordHash = payload.password
    ? await bcrypt.hash(payload.password, 12)
    : await bcrypt.hash(randomToken(), 12);
  const user = await User.create({
    name: payload.name,
    email: payload.email,
    passwordHash,
    role: payload.role,
    departmentId: payload.role === "manager" ? payload.departmentId : null,
    active: true,
  });
  if (!payload.password) await sendInvitation(user);
  return safe(user.toObject());
}

async function countActiveAdmins(excludeId = null) {
  const filter = { role: "admin", active: true };
  if (excludeId) filter._id = { $ne: excludeId };
  return User.countDocuments(filter);
}

async function updateUser(id, payload) {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound();

  if (payload.name) user.name = payload.name;
  if (payload.role && payload.role !== user.role) {
    if (user.role === "admin" && payload.role !== "admin" && (await countActiveAdmins(user._id)) === 0) {
      throw ApiError.conflict("At least one active administrator is required.");
    }
    user.role = payload.role;
    if (payload.role === "admin") user.departmentId = null;
    await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { $set: { revokedAt: new Date() } });
  }
  if (payload.departmentId !== undefined) {
    user.departmentId = payload.departmentId || null;
  }
  if (user.role === "manager") await assertDepartment(user.departmentId);
  if (user.role === "admin") user.departmentId = null;
  await user.save();
  return safe(user.toObject());
}

async function setUserStatus(id, active, actor) {
  if (String(id) === String(actor._id) && active === false) {
    throw ApiError.badRequest("You cannot deactivate your own account.");
  }
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound();
  if (!active && user.role === "admin" && (await countActiveAdmins(user._id)) === 0) {
    throw ApiError.conflict("At least one active administrator is required.");
  }
  user.active = active;
  await user.save();
  if (!active) {
    await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { $set: { revokedAt: new Date() } });
  }
  return safe(user.toObject());
}

async function sendUserReset(id) {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound();
  await sendInvitation(user);
  return { id: String(user._id), message: "A reset link has been sent." };
}

module.exports = { listUsers, getUser, createUser, updateUser, setUserStatus, sendUserReset };
