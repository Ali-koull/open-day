const { connectDB, disconnectDB } = require("../config/db");
const { cleanupExpired } = require("../services/auth.service");
const { cleanupOldStats } = require("../services/stats.service");
const logger = require("../config/logger");

async function run() {
  await connectDB();
  const tokens = await cleanupExpired();
  const stats = await cleanupOldStats();
  logger.info({ tokens, stats }, "Cleanup completed");
  await disconnectDB();
}

run().catch(async (error) => {
  logger.error({ err: error }, "Cleanup failed");
  await disconnectDB().catch(() => {});
  process.exit(1);
});
