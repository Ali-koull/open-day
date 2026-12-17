const env = require("./env");

const allowedOrigins = env.CLIENT_URL.split(",").map((value) => value.trim()).filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "x-revalidate-secret"],
  maxAge: 86400,
};

module.exports = corsOptions;
