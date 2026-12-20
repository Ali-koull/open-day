const env = require("../config/env");

const ACCESS_COOKIE = "access_token";
const REFRESH_COOKIE = "refresh_token";

function baseCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? "none" : "lax",
    path: "/",
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  };
}

function accessCookieOptions(maxAgeMs) {
  return { ...baseCookieOptions(), maxAge: maxAgeMs };
}

function refreshCookieOptions(maxAgeMs) {
  return { ...baseCookieOptions(), maxAge: maxAgeMs, path: "/api/v1/auth" };
}

function setAuthCookies(res, tokens, accessMaxAgeMs, refreshMaxAgeMs) {
  res.cookie(ACCESS_COOKIE, tokens.accessToken, accessCookieOptions(accessMaxAgeMs));
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, refreshCookieOptions(refreshMaxAgeMs));
}

function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE, { ...baseCookieOptions(), path: "/" });
  res.clearCookie(REFRESH_COOKIE, { ...baseCookieOptions(), path: "/api/v1/auth" });
}

module.exports = {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  baseCookieOptions,
  accessCookieOptions,
  refreshCookieOptions,
  setAuthCookies,
  clearAuthCookies,
};
