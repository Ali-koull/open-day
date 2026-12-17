const asyncHandler = require("../utils/asyncHandler");
const authService = require("../services/auth.service");
const ApiError = require("../utils/ApiError");
const { REFRESH_COOKIE, setAuthCookies, clearAuthCookies } = require("../utils/cookies");

function sessionPayload(tokens) {
  return { user: tokens.user };
}

async function login(req, res) {
  const tokens = await authService.login(req.body.email, req.body.password, req);
  setAuthCookies(res, tokens, tokens.accessMaxAgeMs, tokens.refreshMaxAgeMs);
  res.json({ success: true, data: sessionPayload(tokens) });
}

async function refresh(req, res) {
  const raw = req.body?.refreshToken || req.cookies?.[REFRESH_COOKIE];
  const tokens = await authService.rotateRefresh(raw, req);
  setAuthCookies(res, tokens, tokens.accessMaxAgeMs, tokens.refreshMaxAgeMs);
  res.json({ success: true, data: sessionPayload(tokens) });
}

async function logout(req, res) {
  await authService.logout(req.cookies?.[REFRESH_COOKIE], req);
  clearAuthCookies(res);
  res.json({ success: true, data: { message: "Signed out." } });
}

async function me(req, res) {
  res.json({ success: true, data: { user: req.user } });
}

async function updateProfile(req, res) {
  if (!req.body.name && !req.body.email) throw ApiError.badRequest("Nothing to update.");
  const user = await authService.updateProfile(req.user._id, req.body);
  res.json({ success: true, data: { user } });
}

async function changePassword(req, res) {
  const result = await authService.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
  clearAuthCookies(res);
  res.json({ success: true, data: result });
}

async function forgotPassword(req, res) {
  const result = await authService.forgotPassword(req.body.email);
  res.json({ success: true, data: result });
}

async function resetPassword(req, res) {
  const result = await authService.resetPassword(req.body.token, req.body.newPassword);
  res.json({ success: true, data: result });
}

module.exports = {
  login: asyncHandler(login),
  refresh: asyncHandler(refresh),
  logout: asyncHandler(logout),
  me: asyncHandler(me),
  updateProfile: asyncHandler(updateProfile),
  changePassword: asyncHandler(changePassword),
  forgotPassword: asyncHandler(forgotPassword),
  resetPassword: asyncHandler(resetPassword),
};
