const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const env = require("../config/env");
const User = require("../models/User");
const logger = require("../config/logger");

function localized(fr, ar = "", en = "") {
  if (fr && typeof fr === "object" && !Array.isArray(fr)) {
    return {
      fr: typeof fr.fr === "string" ? fr.fr : "",
      ar: typeof fr.ar === "string" ? fr.ar : "",
      en: typeof fr.en === "string" ? fr.en : "",
    };
  }
  return { fr, ar, en };
}

function randomPassword() {
  return `${crypto.randomBytes(9).toString("base64url")}Aa1!`;
}

async function ensureAdmin() {
  let admin = await User.findOne({ role: "admin" });
  if (admin) return { admin, created: false, password: null };
  const password = env.ADMIN_PASSWORD || randomPassword();
  admin = await User.create({
    name: "Administrateur",
    email: env.ADMIN_EMAIL,
    passwordHash: await bcrypt.hash(password, 12),
    role: "admin",
    active: true,
  });
  logger.info(
    { email: admin.email, password },
    "Administrator account created — store this password securely and change it after first login"
  );
  return { admin, created: true, password };
}

module.exports = { localized, randomPassword, ensureAdmin };
