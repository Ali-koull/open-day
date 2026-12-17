const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const { localizedSchema } = require("./schemas");

const mediaSchema = new Schema(
  {
    filename: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    alt: { type: localizedSchema, default: () => ({}) },
    rights: {
      holder: { type: String, trim: true, default: "", maxlength: 200 },
      license: { type: String, trim: true, default: "", maxlength: 120 },
    },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    path: { type: String, required: true, trim: true },
    variants: [
      {
        width: Number,
        path: String,
        url: String,
        size: Number,
        _id: false,
      },
    ],
  },
  { timestamps: true, minimize: false }
);

mediaSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Media", mediaSchema);
