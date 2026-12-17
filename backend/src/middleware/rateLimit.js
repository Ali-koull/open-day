const rateLimit = require("express-rate-limit");
const env = require("../config/env");

function limiter({ windowMs, max, message, skip }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: skip || (() => env.isTest),
    handler(req, res) {
      res.status(429).json({
        error: {
          code: "RATE_LIMITED",
          message: message || "Too many requests. Please try again later.",
        },
      });
    },
  });
}

const loginLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many login attempts. Try again in 15 minutes.",
  skip: () => false,
});

const contactLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many messages sent from this address. Try again in one hour.",
});

const orientationLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  max: 30,
  message: "Too many orientation requests. Try again later.",
});

const statsLimiter = limiter({
  windowMs: 60 * 1000,
  max: 300,
  message: "Too many analytics events.",
});

const publicReadLimiter = limiter({
  windowMs: 60 * 1000,
  max: 200,
  message: "Too many requests.",
});

const mutationLimiter = limiter({
  windowMs: 60 * 1000,
  max: 120,
  message: "Too many write operations.",
});

module.exports = {
  loginLimiter,
  contactLimiter,
  orientationLimiter,
  statsLimiter,
  publicReadLimiter,
  mutationLimiter,
};
