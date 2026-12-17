const Faculty = require("../models/Faculty");
const ApiError = require("../utils/ApiError");
const { pickLocalized, normalizeLang } = require("../utils/localize");
const { revalidate } = require("../utils/revalidate");

const MEDIA_SELECT = "url width height mime alt";

function projectMedia(value, lang) {
  if (!value || typeof value !== "object") return value;
  return {
    id: String(value._id),
    url: value.url,
    width: value.width ?? null,
    height: value.height ?? null,
    mime: value.mime,
    alt: pickLocalized(value.alt, lang),
  };
}

function projectFaculty(doc, lang) {
  const output = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  for (const field of ["name", "presentation", "deanMessage", "slogan", "studentLife"]) {
    output[field] = pickLocalized(output[field], lang);
  }
  output.contacts = {
    ...output.contacts,
    address: pickLocalized(output.contacts?.address, lang),
  };
  output.access = {
    ...output.access,
    directions: pickLocalized(output.access?.directions, lang),
    transport: pickLocalized(output.access?.transport, lang),
    parking: pickLocalized(output.access?.parking, lang),
  };
  output.infrastructures = (output.infrastructures || []).map((item) => ({
    title: pickLocalized(item.title, lang),
    description: pickLocalized(item.description, lang),
    image: projectMedia(item.image, lang),
  }));
  for (const field of ["logo", "heroImage", "buildingImage"]) {
    output[field] = projectMedia(output[field], lang);
  }
  output.id = String(output._id);
  delete output._id;
  delete output.__v;
  delete output.createdAt;
  delete output.updatedAt;
  return output;
}

async function getPublicFaculty(langValue) {
  const doc = await Faculty.findOne()
    .populate("logo heroImage buildingImage infrastructures.image", MEDIA_SELECT)
    .lean();
  if (!doc) throw ApiError.notFound("Faculty information is not published yet.");
  return projectFaculty(doc, normalizeLang(langValue));
}

async function getAdminFaculty() {
  const doc = await Faculty.findOne()
    .populate("logo heroImage buildingImage infrastructures.image", MEDIA_SELECT)
    .lean();
  return doc || null;
}

async function saveFaculty(payload, user) {
  let doc = await Faculty.findOne();
  const data = { ...payload, updatedBy: user._id };
  for (const key of ["id", "_id", "createdAt", "updatedAt", "__v"]) delete data[key];
  if (!doc) {
    if (!data.name?.fr?.trim()) throw ApiError.badRequest("The French name is required.");
    data.createdBy = user._id;
    doc = await Faculty.create(data);
  } else {
    Object.assign(doc, data);
    doc.updatedBy = user._id;
    await doc.save();
  }
  await revalidate(["faculty"]);
  return doc.toObject();
}

module.exports = { getPublicFaculty, getAdminFaculty, saveFaculty };
