const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const { localizedSchema, statusFields } = require("./schemas");

const faqSchema = new Schema(
  {
    question: { type: localizedSchema, required: true },
    answer: { type: localizedSchema, required: true },
    category: {
      type: String,
      enum: ["new_students", "parents", "orientation", "practical"],
      required: true,
      index: true,
    },
    order: { type: Number, default: 0 },
    ...statusFields,
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model("Faq", faqSchema);
