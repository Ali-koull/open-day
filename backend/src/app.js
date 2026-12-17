const path = require("node:path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const mongoSanitize = require("express-mongo-sanitize");
const morgan = require("morgan");
const pinoHttp = require("pino-http");
const swaggerUi = require("swagger-ui-express");
const env = require("./config/env");
const logger = require("./config/logger");
const corsOptions = require("./config/cors");
const requestId = require("./middleware/requestId");
const requireRequestedWith = require("./middleware/requireRequestedWith");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const routes = require("./routes");
const openapi = require("./docs/openapi");
const statsService = require("./services/stats.service");
const mongoose = require("mongoose");

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(requestId);
app.use(
  pinoHttp({
    logger,
    quietReqLogger: true,
    autoLogging: { ignore: (req) => env.isTest || req.url === "/api/v1/health" },
  })
);
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
    referrerPolicy: { policy: "no-referrer" },
    hsts: env.isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
  })
);
app.use(cors(corsOptions));
app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(cookieParser());
app.use(mongoSanitize({ replaceWith: "_" }));

if (!env.isTest) {
  app.use(morgan(env.isProd ? "combined" : "dev"));
}

app.use("/uploads", (req, res, next) => {
  if (req.method === "GET" && req.path.toLowerCase().endsWith(".pdf")) {
    res.set("Content-Disposition", `attachment; filename="${path.basename(req.path)}"`);
  }
  if (req.method === "GET" && req.query.dl === "1") {
    statsService.recordDownload("/uploads", "fr", "other").catch(() => {});
  }
  next();
});

app.use(
  "/uploads",
  express.static(env.uploadDir, {
    maxAge: env.isProd ? "30d" : 0,
    immutable: env.isProd,
    fallthrough: true,
    index: false,
  })
);

app.get("/api/docs.json", (req, res) => res.json(openapi));
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: "Portail JPO API" }));

app.get("/health", (req, res) => {
  const db = mongoose.connection.readyState === 1 ? "up" : "down";
  res.json({ success: true, data: { status: db === "up" ? "ok" : "degraded", db } });
});

app.use("/api/v1", (req, res, next) => {
  res.set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  next();
});
app.use(requireRequestedWith);
app.use("/api/v1", routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
