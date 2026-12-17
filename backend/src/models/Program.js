const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const { localizedSchema, statusFields } = require("./schemas");

const programSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 120 },
    title: { type: localizedSchema, required: true },
    objectives: { type: localizedSchema, default: () => ({}) },
    accessConditions: { type: localizedSchema, default: () => ({}) },
    outline: { type: localizedSchema, default: () => ({}) },
    furtherStudies: { type: localizedSchema, default: () => ({}) },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true, index: true },
    level: { type: String, enum: ["licence", "master", "other"], required: true, index: true },
    duration: {
      value: { type: Number, min: 1, max: 12, default: 3 },
      unit: { type: String, enum: ["semesters", "years"], default: "years" },
    },
    skills: { type: [localizedSchema], default: [] },
    accessConditionsUpdatedAt: { type: Date, default: null },
    officialSourceUrl: { type: String, trim: true, default: "" },
    careers: [{ type: Schema.Types.ObjectId, ref: "Career" }],
    tags: [{ type: String, trim: true, maxlength: 40 }],
    ...statusFields,
  },
  { timestamps: true, minimize: false }
);

programSchema.index({ department: 1, level: 1, status: 1 });
programSchema.index({ "title.fr": "text", "title.ar": "text", "title.en": "text" });

module.exports = mongoose.model("Program", programSchema);
