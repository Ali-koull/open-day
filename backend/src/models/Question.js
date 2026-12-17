const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const { localizedSchema } = require("./schemas");

const weightSchema = new Schema(
  {
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    tag: { type: String, trim: true, default: "", maxlength: 60 },
    points: { type: Number, default: 1, min: 0, max: 100 },
  },
  { _id: false }
);

const optionSchema = new Schema({
  label: { type: localizedSchema, required: true },
  weights: { type: [weightSchema], default: [] },
});

const questionSchema = new Schema(
  {
    text: { type: localizedSchema, required: true },
    type: { type: String, enum: ["single", "multiple"], default: "single" },
    options: { type: [optionSchema], default: [] },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model("Question", questionSchema);
