const crypto = require("node:crypto");

function sha256(value) {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
}

function randomToken(bytes = 48) {
  return crypto.randomBytes(bytes).toString("base64url");
}

function hashIp(value) {
  if (!value) return "";
  const first = String(value).split(",")[0].trim();
  return sha256(`${first}:portal-audit`).slice(0, 24);
}

module.exports = { sha256, randomToken, hashIp };
