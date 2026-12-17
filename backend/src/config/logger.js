const pino = require("pino");
const env = require("./env");

module.exports = pino({
  level: env.NODE_ENV === "test" ? "silent" : env.isProd ? "info" : "debug",
  transport: env.isProd ? undefined : { target: "pino-pretty", options: { colorize: true, translateTime: "SYS:standard" } },
  redact: ["req.headers.authorization", "req.headers.cookie", "req.body.password", "req.body.currentPassword"],
});
