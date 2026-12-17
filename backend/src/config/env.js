const path = require("node:path");
const dotenv = require("dotenv");
const { z } = require("zod");

dotenv.config({ path: path.resolve(process.cwd(), ".env"), quiet: true });

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017/portail_jpo"),
  JWT_ACCESS_SECRET: z.string().min(16).default("dev-access-secret-change-me-please"),
  JWT_REFRESH_SECRET: z.string().min(16).default("dev-refresh-secret-change-me-please"),
  ACCESS_TOKEN_TTL: z.string().default("15m"),
  REFRESH_TOKEN_TTL: z.string().default("7d"),
  CLIENT_URL: z.string().default("http://localhost:3000"),
  PUBLIC_PORTAL_URL: z.string().default("http://localhost:3000"),
  FRONTEND_REVALIDATE_URL: z.string().optional().default(""),
  REVALIDATE_SECRET: z.string().default("dev-only-revalidate-secret"),
  UPLOAD_DIR: z.string().default("./uploads"),
  MAX_UPLOAD_MB: z.coerce.number().positive().default(5),
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().optional().default(587),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  MAIL_FROM: z.string().optional().default("Portail JPO <no-reply@umbb.dz>"),
  COOKIE_DOMAIN: z.string().optional().default(""),
  ADMIN_EMAIL: z.string().email().optional().default("admin@umbb.dz"),
  ADMIN_PASSWORD: z.string().optional().default(""),
});

const parsed = schema.parse(process.env);

if (parsed.NODE_ENV === "production") {
  if (parsed.JWT_ACCESS_SECRET.startsWith("dev-") || parsed.JWT_REFRESH_SECRET.startsWith("dev-")) {
    throw new Error("Refusing to start in production with the development JWT secrets.");
  }
}

const env = {
  ...parsed,
  isProd: parsed.NODE_ENV === "production",
  isTest: parsed.NODE_ENV === "test",
  uploadDir: path.resolve(process.cwd(), parsed.UPLOAD_DIR),
};

module.exports = env;
