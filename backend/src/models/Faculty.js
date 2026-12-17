const mongoose = require("mongoose");
const { Schema } = require("mongoose");
const { localizedSchema } = require("./schemas");

const infrastructureSchema = new Schema(
  {
    title: { type: localizedSchema, default: () => ({}) },
    description: { type: localizedSchema, default: () => ({}) },
    image: { type: Schema.Types.ObjectId, ref: "Media", default: null },
  },
  { _id: false }
);

const socialLinkSchema = new Schema(
  {
    platform: { type: String, trim: true, required: true, maxlength: 40 },
    url: { type: String, trim: true, required: true, maxlength: 500 },
  },
  { _id: false }
);

const facultySchema = new Schema(
  {
    name: { type: localizedSchema, required: true },
    presentation: { type: localizedSchema, default: () => ({}) },
    deanMessage: { type: localizedSchema, default: () => ({}) },
    slogan: { type: localizedSchema, default: () => ({}) },
    studentLife: { type: localizedSchema, default: () => ({}) },
    logo: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    heroImage: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    buildingImage: { type: Schema.Types.ObjectId, ref: "Media", default: null },
    infrastructures: { type: [infrastructureSchema], default: [] },
    contacts: {
      phone: { type: String, trim: true, default: "", maxlength: 40 },
      email: { type: String, trim: true, lowercase: true, default: "", maxlength: 180 },
      address: { type: localizedSchema, default: () => ({}) },
    },
    access: {
      directions: { type: localizedSchema, default: () => ({}) },
      transport: { type: localizedSchema, default: () => ({}) },
      parking: { type: localizedSchema, default: () => ({}) },
      mapUrl: { type: String, trim: true, default: "" },
    },
    socialLinks: { type: [socialLinkSchema], default: [] },
    publicUrl: { type: String, trim: true, default: "" },
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model("Faculty", facultySchema);
