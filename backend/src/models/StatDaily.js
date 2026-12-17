const mongoose = require("mongoose");
const { Schema } = require("mongoose");

const statDailySchema = new Schema(
  {
    date: { type: String, required: true, index: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    metric: {
      type: String,
      enum: ["pageview", "orientation_completed", "qr_scan", "download"],
      required: true,
      index: true,
    },
    path: { type: String, required: true, default: "/" },
    locale: { type: String, enum: ["fr", "ar", "en"], default: "fr" },
    device: { type: String, enum: ["mobile", "tablet", "desktop", "other"], default: "other" },
    count: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

statDailySchema.index({ date: 1, metric: 1, path: 1, locale: 1, device: 1 }, { unique: true });

module.exports = mongoose.model("StatDaily", statDailySchema);
