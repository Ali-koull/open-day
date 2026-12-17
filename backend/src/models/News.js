const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const { localizedSchema, statusFields } = require("./schemas");

const newsSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 120 },
    title: { type: localizedSchema, required: true },
    summary: { type: localizedSchema, default: () => ({}) },
    body: { type: localizedSchema, default: () => ({}) },
    coverImage: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    ...statusFields,
  },
  { timestamps: true, minimize: false }
);

newsSchema.index({ status: 1, publishedAt: -1 });

module.exports = mongoose.model("News", newsSchema);
