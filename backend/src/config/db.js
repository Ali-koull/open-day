const os = require("node:os");
const mongoose = require("mongoose");
const env = require("./env");
const logger = require("./logger");

mongoose.set("strictQuery", true);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connectDB(uri = env.MONGODB_URI, attempts = 5) {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
        runtimeAdapters: { os },
        autoIndex: !env.isProd,
      });
      return mongoose.connection;
    } catch (error) {
      lastError = error;
      logger.warn({ attempt, attempts, err: error.message }, "MongoDB connection attempt failed");
      if (attempt < attempts) await sleep(2000 * attempt);
    }
  }
  throw lastError;
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDB, disconnectDB, mongoose };
