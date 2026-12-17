const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const sharp = require("sharp");
const env = require("../config/env");
const Media = require("../models/Media");
const News = require("../models/News");
const Resource = require("../models/Resource");
const Department = require("../models/Department");
const Faculty = require("../models/Faculty");
const ApiError = require("../utils/ApiError");
const { buildMeta } = require("../utils/pagination");
const { revalidate } = require("../utils/revalidate");

const IMAGE_FORMATS = new Set(["jpeg", "png", "webp"]);

async function ensureUploadDir() {
  await fs.mkdir(env.uploadDir, { recursive: true });
}

function urlFor(filename) {
  return `/uploads/${filename}`;
}

function isPdf(buffer) {
  return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
}

async function processImage(buffer, base) {
  let metadata;
  try {
    metadata = await sharp(buffer).metadata();
  } catch {
    throw ApiError.unsupportedMedia("The file is not a valid image.");
  }
  if (!IMAGE_FORMATS.has(metadata.format)) {
    throw ApiError.unsupportedMedia("Only JPEG, PNG and WebP images are allowed.");
  }
  const widths = [400, 800, 1600].filter((width) => width <= (metadata.width || 0));
  if (!widths.length) widths.push(metadata.width || 400);
  const variants = [];
  for (const width of widths) {
    const filename = `${base}-${width}.webp`;
    const destination = path.join(env.uploadDir, filename);
    const info = await sharp(buffer)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(destination);
    variants.push({
      width: info.width,
      path: destination,
      url: urlFor(filename),
      size: info.size,
    });
  }
  const main = variants.reduce((largest, variant) => (variant.width > largest.width ? variant : largest), variants[0]);
  return {
    filename: path.basename(main.path),
    path: main.path,
    url: main.url,
    mime: "image/webp",
    size: main.size,
    width: main.width,
    height: main.height,
    variants,
  };
}

async function storeImage(file, user, meta = {}) {
  if (!file) throw ApiError.badRequest("No file uploaded.");
  await ensureUploadDir();
  const base = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  const stored = await processImage(file.buffer, base);
  if (!meta.alt?.fr?.trim()) throw ApiError.badRequest("French alternative text is required.");
  const media = await Media.create({
    ...stored,
    alt: meta.alt || { fr: "", ar: "", en: "" },
    rights: meta.rights || { holder: "", license: "" },
    uploadedBy: user._id,
  });
  return media.toObject();
}

async function storeDocument(file, user, meta = {}) {
  if (!file) throw ApiError.badRequest("No file uploaded.");
  if (file.mimetype !== "application/pdf" || !isPdf(file.buffer)) {
    throw ApiError.unsupportedMedia("Only PDF documents are allowed.");
  }
  await ensureUploadDir();
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.pdf`;
  const destination = path.join(env.uploadDir, filename);
  await fs.writeFile(destination, file.buffer);
  const media = await Media.create({
    filename,
    path: destination,
    url: urlFor(filename),
    mime: "application/pdf",
    size: file.size,
    width: null,
    height: null,
    alt: { fr: "", ar: "", en: "" },
    rights: meta.rights || { holder: "", license: "" },
    uploadedBy: user._id,
    variants: [],
  });
  return media.toObject();
}

async function listMedia(query, user) {
  const filter = {};
  if (user.role === "manager") filter.uploadedBy = user._id;
  if (query.q) {
    const escaped = String(query.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ filename: new RegExp(escaped, "i") }, { "alt.fr": new RegExp(escaped, "i") }];
  }
  const [items, total] = await Promise.all([
    Media.find(filter)
      .sort("-createdAt")
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .populate("uploadedBy", "name email")
      .lean(),
    Media.countDocuments(filter),
  ]);
  return { items, meta: buildMeta(total, query.page, query.limit) };
}

async function assertMediaAccess(media, user) {
  if (!media) throw ApiError.notFound();
  if (user.role === "manager" && String(media.uploadedBy) !== String(user._id)) {
    throw ApiError.forbidden("You can only edit your own uploads.");
  }
}

async function updateMedia(id, payload, user) {
  const media = await Media.findById(id);
  await assertMediaAccess(media, user);
  if (payload.alt) media.alt = { ...media.alt.toObject(), ...payload.alt };
  if (payload.rights) media.rights = { ...media.rights.toObject(), ...payload.rights };
  await media.save();
  await revalidate(["static"]);
  return media.toObject();
}

async function mediaReferences(media) {
  const [news, departments, resources, faculty] = await Promise.all([
    News.countDocuments({ coverImage: media._id }),
    Department.countDocuments({ $or: [{ coverImage: media._id }, { cardImage: media._id }] }),
    Resource.countDocuments({ file: media._id }),
    Faculty.countDocuments({
      $or: [
        { logo: media._id },
        { heroImage: media._id },
        { buildingImage: media._id },
        { "infrastructures.image": media._id },
      ],
    }),
  ]);
  return { news, departments, resources, faculty };
}

async function deleteMedia(id) {
  const media = await Media.findById(id);
  if (!media) throw ApiError.notFound();
  const refs = await mediaReferences(media);
  const blocking = Object.fromEntries(Object.entries(refs).filter(([, count]) => count > 0));
  if (Object.keys(blocking).length) {
    throw new ApiError(409, "HAS_DEPENDENCIES", "This media is used by other content.", blocking);
  }
  for (const filePath of [media.path, ...(media.variants || []).map((variant) => variant.path)]) {
    if (filePath) await fs.unlink(filePath).catch(() => {});
  }
  await media.deleteOne();
  await revalidate(["static"]);
  return { id: String(id), deleted: true };
}

module.exports = {
  storeImage,
  storeDocument,
  listMedia,
  updateMedia,
  deleteMedia,
  ensureUploadDir,
  mediaReferences,
};
