const cron = require("node-cron");
const logger = require("../config/logger");
const { cleanupExpired } = require("../services/auth.service");
const { cleanupOldStats } = require("../services/stats.service");
const AuditLog = require("../models/AuditLog");
const Message = require("../models/Message");

const tasks = [];

function startJobs() {
  tasks.push(
    cron.schedule("15 3 * * *", async () => {
      try {
        const count = await cleanupExpired();
        if (count) logger.info({ count }, "Expired tokens and reset links removed");
      } catch (error) {
        logger.warn({ err: error.message }, "Token cleanup failed");
      }
    })
  );
  tasks.push(
    cron.schedule("30 3 1 * *", async () => {
      try {
        const stats = await cleanupOldStats();
        const twoYearsAgo = new Date(Date.now() - 2 * 365 * 24 * 60 * 60 * 1000);
        const audit = await AuditLog.deleteMany({ createdAt: { $lt: twoYearsAgo } });
        const messages = await Message.deleteMany({ createdAt: { $lt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } });
        logger.info(
          { stats, audit: audit.deletedCount, messages: messages.deletedCount },
          "Monthly retention cleanup completed"
        );
      } catch (error) {
        logger.warn({ err: error.message }, "Retention cleanup failed");
      }
    })
  );
  logger.info({ tasks: tasks.length }, "Scheduled jobs started");
}

function stopJobs() {
  while (tasks.length) {
    const task = tasks.pop();
    task.stop();
  }
}

module.exports = { startJobs, stopJobs };
