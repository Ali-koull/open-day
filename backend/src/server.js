const app = require("./app");
const env = require("./config/env");
const logger = require("./config/logger");
const { connectDB, disconnectDB } = require("./config/db");
const { startJobs, stopJobs } = require("./jobs");
const { ensureUploadDir } = require("./services/media.service");

let server;

async function start() {
  await connectDB();
  await ensureUploadDir();
  server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT, env: env.NODE_ENV }, "Portail JPO API listening");
  });
  startJobs();
}

async function shutdown(signal) {
  logger.info({ signal }, "Shutting down");
  stopJobs();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("unhandledRejection", (error) => {
  logger.error({ err: error }, "Unhandled promise rejection");
});

start().catch((error) => {
  logger.error({ err: error }, "Unable to start the API");
  process.exit(1);
});
