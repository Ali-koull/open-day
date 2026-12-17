const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const { localizedSchema, statusFields } = require("./schemas");

const resourceSchema = new Schema(
  {
    title: { type: localizedSchema, required: true },
    type: { type: String, enum: ["pdf", "video", "link", "gallery"], required: true, index: true },
    file: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    url: { type: String, trim: true, default: "" },
    department: { type: Schema.Types.ObjectId, ref: "Department", default: null, index: true },
    rights: {
      holder: { type: String, trim: true, default: "", maxlength: 200 },
      license: { type: String, trim: true, default: "", maxlength: 120 },
      notes: { type: String, trim: true, default: "", maxlength: 500 },
    },
    updatedDate: { type: Date, default: Date.now },
    ...statusFields,
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model("Resource", resourceSchema);
