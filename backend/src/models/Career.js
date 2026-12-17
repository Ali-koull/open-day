const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const { localizedSchema, statusFields } = require("./schemas");

const careerSchema = new Schema(
  {
    title: { type: localizedSchema, required: true },
    sector: { type: localizedSchema, required: true },
    description: { type: localizedSchema, default: () => ({}) },
    furtherStudies: { type: localizedSchema, default: () => ({}) },
    departments: [{ type: Schema.Types.ObjectId, ref: "Department" }],
    ...statusFields,
  },
  { timestamps: true, minimize: false }
);

careerSchema.index({ departments: 1, status: 1 });

module.exports = mongoose.model("Career", careerSchema);
