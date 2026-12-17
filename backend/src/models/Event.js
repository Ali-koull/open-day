const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const { localizedSchema, statusFields } = require("./schemas");

const eventSchema = new Schema(
  {
    title: { type: localizedSchema, required: true },
    description: { type: localizedSchema, default: () => ({}) },
    location: { type: localizedSchema, required: true },
    stand: { type: localizedSchema, default: () => ({}) },
    type: {
      type: String,
      enum: ["conference", "presentation", "visit", "demonstration", "other"],
      required: true,
      index: true,
    },
    date: { type: Date, required: true, index: true },
    startTime: {
      type: String,
      required: true,
      validate: { validator: (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value || ""), message: "startTime must be HH:mm." },
    },
    endTime: {
      type: String,
      required: true,
      validate: { validator: (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value || ""), message: "endTime must be HH:mm." },
    },
    department: { type: Schema.Types.ObjectId, ref: "Department", default: null, index: true },
    featured: { type: Boolean, default: false, index: true },
    ...statusFields,
  },
  { timestamps: true, minimize: false }
);

eventSchema.pre("validate", function validateTimes() {
  if (this.startTime && this.endTime && this.endTime <= this.startTime) {
    throw new Error("endTime must be after startTime.");
  }
});

eventSchema.index({ date: 1, startTime: 1 });

module.exports = mongoose.model("Event", eventSchema);
