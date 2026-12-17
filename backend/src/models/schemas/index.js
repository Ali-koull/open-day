const { Schema } = require("mongoose");

const localizedSchema = new Schema(
  {
    fr: { type: String, trim: true, default: "" },
    ar: { type: String, trim: true, default: "" },
    en: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const STATUSES = ["draft", "pending_review", "published", "archived"];

const reviewSchema = new Schema(
  {
    submittedAt: { type: Date, default: null },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    comment: { type: String, trim: true, maxlength: 1000, default: "" },
  },
  { _id: false }
);

const statusFields = {
  status: { type: String, enum: STATUSES, default: "draft", index: true },
  publishedAt: { type: Date, default: null },
  review: { type: reviewSchema, default: () => ({}) },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  updatedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
};

module.exports = { localizedSchema, STATUSES, statusFields, reviewSchema };
