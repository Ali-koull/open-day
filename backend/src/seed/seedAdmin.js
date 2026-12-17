const bcrypt = require("bcryptjs");
const env = require("../config/env");
const { connectDB, disconnectDB } = require("../config/db");
const User = require("../models/User");
const { ensureAdmin, randomPassword } = require("./utils");
const logger = require("../config/logger");

async function run() {
  await connectDB();
  const existing = await User.findOne({ email: env.ADMIN_EMAIL });
  if (existing && process.env.FORCE !== "true") {
    logger.info({ email: existing.email }, "Admin already exists — set FORCE=true to reset the password");
    await disconnectDB();
    return;
  }
  const password = env.ADMIN_PASSWORD || randomPassword();
  const passwordHash = await bcrypt.hash(password, 12);
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.role = "admin";
    existing.active = true;
    await existing.save();
  } else {
    await User.create({
      name: "Administrateur",
      email: env.ADMIN_EMAIL,
      passwordHash,
      role: "admin",
      active: true,
    });
  }
  logger.info({ email: env.ADMIN_EMAIL, password }, "Administrator ready — store this password securely and change it after first login");
  await disconnectDB();
}

run().catch(async (error) => {
  logger.error({ err: error }, "Admin seeding failed");
  await disconnectDB().catch(() => {});
  process.exit(1);
});
