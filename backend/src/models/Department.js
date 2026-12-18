const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const { localizedSchema, statusFields } = require("./schemas");

const activitySchema = new Schema(
  {
    type: { type: String, enum: ["lab", "project", "club"], required: true },
    title: { type: localizedSchema, default: () => ({}) },
    description: { type: localizedSchema, default: () => ({}) },
  },
  { _id: false }
);

const departmentSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 120 },
    name: { type: localizedSchema, required: true },
    tagline: { type: localizedSchema, default: () => ({}) },
    description: { type: localizedSchema, default: () => ({}) },
    studyOrganization: { type: localizedSchema, default: () => ({}) },
    accentColor: {
      type: String,
      trim: true,
      default: "#1D4ED8",
      validate: {
        validator: (value) => /^#[0-9a-fA-F]{6}$/.test(value || ""),
        message: "accentColor must be a hex color.",
      },
    },
    coverImage: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    cardImage: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    domains: { type: [localizedSchema], default: [] },
    skills: { type: [localizedSchema], default: [] },
    activities: { type: [activitySchema], default: [] },
    contacts: {
      email: { type: String, trim: true, lowercase: true, default: "", maxlength: 180 },
      phone: { type: String, trim: true, default: "", maxlength: 40 },
      location: { type: String, trim: true, default: "", maxlength: 200 },
    },
    managerId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    order: { type: Number, min: 1, max: 8, default: 1 },
    ...statusFields,
  },
  { timestamps: true, minimize: false }
);

departmentSchema.index({ order: 1 });

module.exports = mongoose.model("Department", departmentSchema);
