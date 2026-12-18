const mongoose = require("mongoose");
const Department = require("../models/Department");
const Program = require("../models/Program");
const Career = require("../models/Career");
const Event = require("../models/Event");
const Resource = require("../models/Resource");
const Faq = require("../models/Faq");
const News = require("../models/News");
const Question = require("../models/Question");
const Media = require("../models/Media");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const { buildMeta } = require("../utils/pagination");
const { applyTransition, canTransition } = require("../utils/workflow");
const { revalidate } = require("../utils/revalidate");
const { pickLocalized, normalizeLang } = require("../utils/localize");
const { sanitizeLocalized } = require("../utils/sanitize");

const MEDIA_SELECT = "url width height mime alt";

const configs = {
  departments: {
    model: Department,
    label: "department",
    tags: ["departments"],
    localized: [
      "name",
      "tagline",
      "description",
      "studyOrganization",
      "domains",
      "skills",
      "activities.title",
      "activities.description",
    ],
    search: ["name.fr", "name.ar", "name.en", "slug"],
    sort: ["order", "name.fr", "createdAt", "updatedAt", "status"],
    defaultSort: "order",
    populate: [{ path: "cardImage", select: MEDIA_SELECT }, { path: "coverImage", select: MEDIA_SELECT }],
    managerField: null,
    managerCanCreate: false,
  },
  programs: {
    model: Program,
    label: "program",
    tags: ["programs", "departments"],
    localized: ["title", "objectives", "accessConditions", "outline", "furtherStudies", "skills"],
    search: ["title.fr", "title.ar", "title.en", "slug", "tags"],
    sort: ["title.fr", "level", "publishedAt", "createdAt", "updatedAt", "status"],
    defaultSort: "title.fr",
    populate: [
      { path: "department", select: "name slug accentColor order status" },
      { path: "careers", select: "title sector status" },
    ],
    managerField: "department",
    readiness(record) {
      const missing = [];
      if (!record.accessConditions?.fr?.trim()) missing.push("accessConditions.fr");
      if (!record.accessConditionsUpdatedAt) missing.push("accessConditionsUpdatedAt");
      if (!record.officialSourceUrl) missing.push("officialSourceUrl");
      return missing;
    },
  },
  careers: {
    model: Career,
    label: "career",
    tags: ["careers", "programs"],
    localized: ["title", "sector", "description", "furtherStudies"],
    search: ["title.fr", "title.ar", "title.en", "sector.fr"],
    sort: ["title.fr", "createdAt", "updatedAt", "status"],
    defaultSort: "title.fr",
    populate: [{ path: "departments", select: "name slug accentColor" }],
    managerField: "departments",
  },
  events: {
    model: Event,
    label: "event",
    tags: ["events"],
    localized: ["title", "description", "location", "stand"],
    search: ["title.fr", "title.ar", "title.en", "location.fr", "stand.fr"],
    sort: ["date", "startTime", "title.fr", "createdAt", "updatedAt", "status"],
    defaultSort: "date",
    populate: [{ path: "department", select: "name slug accentColor" }],
    managerField: "department",
  },
  resources: {
    model: Resource,
    label: "resource",
    tags: ["resources"],
    localized: ["title"],
    search: ["title.fr", "title.ar", "title.en", "type"],
    sort: ["updatedDate", "title.fr", "createdAt", "updatedAt", "status"],
    defaultSort: "-updatedDate",
    populate: [
      { path: "department", select: "name slug accentColor" },
      { path: "file", select: MEDIA_SELECT },
    ],
    managerField: "department",
    readiness(record) {
      return record.rights?.holder?.trim() ? [] : ["rights.holder"];
    },
  },
  faqs: {
    model: Faq,
    label: "faq",
    tags: ["faqs"],
    localized: ["question", "answer"],
    search: ["question.fr", "question.ar", "question.en", "answer.fr"],
    sort: ["order", "question.fr", "createdAt", "updatedAt", "status"],
    defaultSort: "order",
    managerField: null,
    managerAllowed: false,
    readiness(record) {
      return record.answer?.fr?.trim() ? [] : ["answer.fr"];
    },
  },
  news: {
    model: News,
    label: "news",
    tags: ["news"],
    localized: ["title", "summary", "body"],
    search: ["title.fr", "title.ar", "title.en", "summary.fr", "slug"],
    sort: ["publishedAt", "title.fr", "createdAt", "updatedAt", "status"],
    defaultSort: "-publishedAt",
    populate: [{ path: "coverImage", select: MEDIA_SELECT }],
    managerField: null,
    managerAllowed: false,
    readiness(record) {
      return record.body?.fr?.trim() ? [] : ["body.fr"];
    },
  },
  questions: {
    model: Question,
    label: "question",
    tags: ["questionnaire"],
    localized: ["text", "options.label"],
    search: ["text.fr", "text.ar", "text.en"],
    sort: ["order", "createdAt", "updatedAt"],
    defaultSort: "order",
    managerField: null,
    managerAllowed: false,
  },
};

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getConfig(name) {
  const config = configs[name];
  if (!config) throw ApiError.notFound("Unknown content type.");
  return config;
}

function assertRoleAccess(config, user) {
  if (user.role === "manager" && config.managerAllowed === false) {
    throw ApiError.forbidden("Only administrators can manage this content.");
  }
}

function scopeFilter(config, user, filter = {}) {
  if (user.role === "manager" && config.label === "department") {
    filter._id = user.departmentId;
  } else if (user.role === "manager" && config.managerField === "department") {
    filter.department = user.departmentId;
  } else if (user.role === "manager" && config.managerField === "departments") {
    filter.departments = user.departmentId;
  }
  return filter;
}

function assertScoped(config, record, user) {
  if (!record) throw ApiError.notFound();
  if (user.role !== "manager") return;
  if (config.label === "department") {
    if (String(record._id) !== String(user.departmentId)) throw ApiError.forbidden();
  } else if (config.managerField === "department") {
    if (!record[config.managerField] || String(record[config.managerField]) !== String(user.departmentId)) {
      throw ApiError.forbidden("You can only manage content for your own department.");
    }
  } else if (config.managerField === "departments") {
    const included = (record.departments || []).some((id) => String(id) === String(user.departmentId));
    if (!included) throw ApiError.forbidden("You can only manage content for your own department.");
  }
}

function referenceValue(value) {
  if (value && typeof value === "object" && value._id) return String(value._id);
  return value;
}

async function ensureDepartment(departmentId) {
  if (!departmentId) throw ApiError.badRequest("A department is required.");
  const exists = await Department.exists({ _id: departmentId });
  if (!exists) throw ApiError.badRequest("The selected department does not exist.");
}

async function validateReferences(name, record, user) {
  if (["programs", "events", "resources"].includes(name)) {
    const departmentId = referenceValue(record.department);
    if (user.role === "manager") {
      record.department = user.departmentId;
      await ensureDepartment(user.departmentId);
    } else if (departmentId) {
      await ensureDepartment(departmentId);
    } else if (name === "programs") {
      throw ApiError.badRequest("A department is required.");
    }
  }
  if (name === "careers") {
    const ids = [...new Set((record.departments || []).map(String))];
    if (user.role === "manager") {
      if (!ids.includes(String(user.departmentId))) ids.push(String(user.departmentId));
      record.departments = ids;
    }
    if (ids.length) {
      const count = await Department.countDocuments({ _id: { $in: ids } });
      if (count !== ids.length) throw ApiError.badRequest("One or more departments do not exist.");
    }
  }
  if (name === "programs") {
    const careers = (record.careers || []).map(String);
    if (careers.length) {
      const count = await Career.countDocuments({ _id: { $in: careers } });
      if (count !== careers.length) throw ApiError.badRequest("One or more careers do not exist.");
    }
  }
  if (name === "resources") {
    if (!record.file && !record.url) throw ApiError.badRequest("A file or a URL is required.");
    if (record.file) {
      const exists = await Media.exists({ _id: record.file });
      if (!exists) throw ApiError.badRequest("The selected media does not exist.");
    }
  }
  if (name === "questions") {
    const departmentIds = (record.options || []).flatMap((option) =>
      (option.weights || []).map((weight) => referenceValue(weight.department))
    );
    if (departmentIds.length) {
      const unique = [...new Set(departmentIds.map(String))];
      const count = await Department.countDocuments({ _id: { $in: unique } });
      if (count !== unique.length) throw ApiError.badRequest("A scoring weight references an unknown department.");
    }
  }
}

function stripProtected(payload) {
  const clean = { ...payload };
  for (const key of [
    "_id",
    "id",
    "createdBy",
    "updatedBy",
    "publishedAt",
    "review",
    "createdAt",
    "updatedAt",
    "__v",
    "status",
  ]) {
    delete clean[key];
  }
  return clean;
}

async function assertSlugAvailable(name, slug, excludeId = null) {
  if (!slug) return;
  const filter = { slug };
  if (excludeId) filter._id = { $ne: excludeId };
  const exists = await configs[name].model.exists(filter);
  if (exists) {
    throw ApiError.conflict("This slug is already used.", [{ field: "slug", message: "Slug already used." }]);
  }
}

async function preparePayload(name, payload, user, { isUpdate = false, existing = null } = {}) {
  const config = getConfig(name);
  const data = stripProtected(payload);
  data.updatedBy = user._id;
  if (!isUpdate) data.createdBy = user._id;

  if (isUpdate && name === "departments" && user.role === "manager") {
    delete data.slug;
    delete data.order;
    delete data.managerId;
  }

  for (const field of ["department", "file", "coverImage", "cardImage", "logo", "heroImage", "buildingImage"]) {
    if (data[field] === "" || data[field] === null) data[field] = null;
  }
  for (const field of ["departments", "careers"]) {
    if (Array.isArray(data[field])) data[field] = data[field].map(referenceValue);
  }
  if (user.role === "manager" && ["programs", "events", "resources"].includes(name)) {
    data.department = user.departmentId;
  }
  if (user.role === "manager" && name === "careers") {
    const list = (data.departments || []).map(String);
    if (!list.includes(String(user.departmentId))) list.push(String(user.departmentId));
    data.departments = list;
  }

  if (data.slug) {
    data.slug = String(data.slug).trim().toLowerCase();
    await assertSlugAvailable(name, data.slug, existing?._id || null);
  }

  if (name === "programs") {
    const accessChanged =
      data.accessConditions && (!existing || JSON.stringify(existing.accessConditions || {}) !== JSON.stringify(data.accessConditions));
    if (accessChanged && !data.accessConditionsUpdatedAt) data.accessConditionsUpdatedAt = new Date();
    if (!isUpdate && data.accessConditions?.fr && !data.accessConditionsUpdatedAt) {
      data.accessConditionsUpdatedAt = new Date();
    }
  }
  if (name === "news" && data.body) data.body = sanitizeLocalized(data.body);
  if (name === "questions" && Array.isArray(data.options)) {
    data.options = data.options.map((option) => {
      const clean = {
        label: option.label,
        weights: (option.weights || []).map((weight) => ({ ...weight, department: referenceValue(weight.department) })),
      };
      if (option._id) clean._id = option._id;
      return clean;
    });
  }

  const merged = existing ? { ...existing.toObject(), ...data } : data;
  await validateReferences(name, merged, user);
  return data;
}

function applyAdminFilters(name, query, filter, user) {
  const config = getConfig(name);
  scopeFilter(config, user, filter);
  if (query.status) filter.status = query.status;
  if (query.department) {
    if (config.managerField === "departments") filter.departments = query.department;
    else if (config.managerField === "department") filter.department = query.department;
    else if (name === "departments") filter._id = query.department;
  }
  if (name === "programs" && query.level) filter.level = query.level;
  if (["events", "resources"].includes(name) && query.type) filter.type = query.type;
  if (name === "faqs" && query.category) filter.category = query.category;
  if (query.q) {
    const regex = new RegExp(escapeRegex(query.q), "i");
    filter.$or = config.search.map((field) => ({ [field]: regex }));
  }
  return filter;
}

async function listAdmin(name, query, user) {
  const config = getConfig(name);
  assertRoleAccess(config, user);
  const filter = applyAdminFilters(name, query, {}, user);
  const sort = query.sort && config.sort.includes(query.sort.replace(/^-/, "")) ? query.sort : config.defaultSort;
  let builder = config.model
    .find(filter)
    .sort(sort)
    .skip((query.page - 1) * query.limit)
    .limit(query.limit);
  for (const populate of config.populate || []) builder = builder.populate(populate);
  const [items, total] = await Promise.all([builder.lean(), config.model.countDocuments(filter)]);
  return { items, meta: buildMeta(total, query.page, query.limit) };
}

async function getAdmin(name, id, user) {
  const config = getConfig(name);
  assertRoleAccess(config, user);
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound();
  let builder = config.model.findById(id);
  for (const populate of config.populate || []) builder = builder.populate(populate);
  const record = await builder.lean();
  assertScoped(config, record, user);
  return record;
}

async function create(name, payload, user) {
  const config = getConfig(name);
  assertRoleAccess(config, user);
  if (name === "departments") {
    if (user.role !== "admin") throw ApiError.forbidden("Only administrators can create departments.");
    const count = await Department.countDocuments();
    if (count >= 8) throw ApiError.conflict("The faculty already has eight departments.");
  }
  const data = await preparePayload(name, payload, user);
  data.status = "draft";
  const record = await config.model.create(data);
  await revalidate(config.tags);
  return record.toObject();
}

async function update(name, id, payload, user) {
  const config = getConfig(name);
  assertRoleAccess(config, user);
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound();
  const existing = await config.model.findById(id);
  assertScoped(config, existing, user);
  const data = await preparePayload(name, payload, user, { isUpdate: true, existing });
  Object.assign(existing, data);
  if (user.role === "manager" && existing.status === "published") {
    existing.status = "pending_review";
    existing.review = {
      submittedAt: new Date(),
      reviewedBy: null,
      comment: "Modified by manager — awaiting review.",
    };
  }
  existing.updatedBy = user._id;
  await existing.save();
  if (existing.status === "published") await revalidate(config.tags);
  return existing.toObject();
}

async function changeStatus(name, id, to, comment, user) {
  const config = getConfig(name);
  assertRoleAccess(config, user);
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound();
  const record = await config.model.findById(id);
  assertScoped(config, record, user);
  if (!canTransition(user, record.status, to)) {
    throw ApiError.conflict(`Transition ${record.status} -> ${to} is not allowed for your role.`);
  }
  if (to === "published" && typeof config.readiness === "function") {
    const missing = config.readiness(record);
    if (missing.length) {
      throw new ApiError(
        409,
        "PUBLISH_REQUIREMENTS",
        "This content cannot be published yet.",
        missing.map((field) => ({ field, message: `${field} is required before publication.` }))
      );
    }
  }
  const previous = applyTransition(record, user, to, comment);
  await record.save();
  await revalidate(config.tags);
  return { record: record.toObject(), previous };
}

async function dependencyList(name, id) {
  if (name === "departments") {
    return {
      programs: await Program.countDocuments({ department: id }),
      events: await Event.countDocuments({ department: id }),
      resources: await Resource.countDocuments({ department: id }),
      careers: await Career.countDocuments({ departments: id }),
      users: await User.countDocuments({ departmentId: id }),
    };
  }
  if (name === "careers") return { programs: await Program.countDocuments({ careers: id }) };
  return {};
}

async function remove(name, id, user) {
  const config = getConfig(name);
  assertRoleAccess(config, user);
  if (user.role !== "admin") throw ApiError.forbidden();
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound();
  const record = await config.model.findById(id);
  assertScoped(config, record, user);
  if (!record) throw ApiError.notFound();

  if (record.status !== "draft") {
    const previous = applyTransition(record, user, "archived", "Archived instead of deleted");
    await record.save();
    await revalidate(config.tags);
    return { id: String(id), deleted: false, archived: true, previous, record: record.toObject() };
  }

  const dependencies = await dependencyList(name, id);
  const blocking = Object.fromEntries(Object.entries(dependencies).filter(([, count]) => count > 0));
  if (Object.keys(blocking).length) {
    throw new ApiError(409, "HAS_DEPENDENCIES", "This content is still referenced and cannot be deleted.", blocking);
  }
  await record.deleteOne();
  await revalidate(config.tags);
  return { id: String(id), deleted: true, archived: false };
}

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

function projectReference(value, lang, fields = []) {
  if (!value || typeof value !== "object") return value;
  const ref = { ...value, id: String(value._id) };
  delete ref._id;
  delete ref.__v;
  if (ref.alt || ref.mime) return projectMedia(ref, lang);
  for (const field of fields) {
    if (ref[field] !== undefined) ref[field] = pickLocalized(ref[field], lang);
  }
  return ref;
}

function localizePath(output, path, lang) {
  const parts = path.split(".");
  if (parts.length === 1) {
    if (output[path] !== undefined) {
      output[path] = Array.isArray(output[path])
        ? output[path].map((item) => pickLocalized(item, lang))
        : pickLocalized(output[path], lang);
    }
    return;
  }
  const [parent, child] = parts;
  if (Array.isArray(output[parent])) {
    output[parent] = output[parent].map((item) => ({
      ...item,
      [child]: pickLocalized(item[child], lang),
    }));
  } else if (output[parent] && typeof output[parent] === "object") {
    output[parent] = { ...output[parent], [child]: pickLocalized(output[parent][child], lang) };
  }
}

function publicProjection(doc, config, lang) {
  const output = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  for (const field of [
    "__v",
    "createdBy",
    "updatedBy",
    "review",
    "createdAt",
    "updatedAt",
    "status",
  ]) {
    delete output[field];
  }
  output.id = String(output._id);
  delete output._id;
  for (const field of config.localized) localizePath(output, field, lang);

  if (output.department && typeof output.department === "object") {
    output.department = projectReference(output.department, lang, ["name"]);
  }
  if (Array.isArray(output.departments)) {
    output.departments = output.departments.map((item) => projectReference(item, lang, ["name"]));
  }
  if (Array.isArray(output.careers)) {
    output.careers = output.careers.map((item) => projectReference(item, lang, ["title", "sector"]));
  }
  for (const field of ["cardImage", "coverImage", "heroImage", "buildingImage", "logo", "file"]) {
    if (output[field] && typeof output[field] === "object") output[field] = projectMedia(output[field], lang);
  }
  return output;
}

async function resolveDepartmentFilter(query, filter, config) {
  if (!query.department) return true;
  const department = await Department.findOne({ slug: query.department, status: "published" }).select("_id").lean();
  if (!department) return false;
  if (config.managerField === "departments") filter.departments = department._id;
  else filter.department = department._id;
  return true;
}

function publicFilter(name, query, filter = {}) {
  const config = getConfig(name);
  filter.status = "published";
  if (query.q) {
    const regex = new RegExp(escapeRegex(query.q), "i");
    filter.$or = config.search.map((field) => ({ [field]: regex }));
  }
  if (name === "programs" && query.level) filter.level = query.level;
  if (["events", "resources"].includes(name) && query.type) filter.type = query.type;
  if (name === "faqs" && query.category) filter.category = query.category;
  if (name === "events") {
    if (query.featured === "true") filter.featured = true;
    if (query.day) {
      const start = new Date(`${query.day}T00:00:00.000Z`);
      const end = new Date(`${query.day}T23:59:59.999Z`);
      filter.date = { $gte: start, $lte: end };
    }
  }
  return filter;
}

async function listPublic(name, query) {
  const config = getConfig(name);
  if (name === "questions") throw ApiError.notFound();
  const lang = normalizeLang(query.lang);
  const filter = publicFilter(name, query, {});
  const departmentOk = await resolveDepartmentFilter(query, filter, config);
  if (!departmentOk) return { items: [], meta: buildMeta(0, query.page, query.limit), lang };

  const sort = query.sort && config.sort.includes(query.sort.replace(/^-/, "")) ? query.sort : config.defaultSort;
  let builder = config.model
    .find(filter)
    .sort(sort)
    .skip((query.page - 1) * query.limit)
    .limit(query.limit);
  for (const populate of config.populate || []) builder = builder.populate(populate);
  const [items, total] = await Promise.all([builder.lean(), config.model.countDocuments(filter)]);
  return {
    items: items.map((item) => publicProjection(item, config, lang)),
    meta: buildMeta(total, query.page, query.limit),
    lang,
  };
}

async function getPublicBySlug(name, slug, lang) {
  const config = getConfig(name);
  let builder = config.model.findOne({ slug, status: "published" });
  for (const populate of config.populate || []) builder = builder.populate(populate);
  const record = await builder.lean();
  if (!record) throw ApiError.notFound();
  const normalized = normalizeLang(lang);
  const projected = publicProjection(record, config, normalized);

  if (name === "departments") {
    const programs = await Program.find({ department: record._id, status: "published" })
      .sort("title.fr")
      .select("slug title level duration")
      .lean();
    projected.programs = programs.map((program) => ({
      id: String(program._id),
      slug: program.slug,
      title: pickLocalized(program.title, normalized),
      level: program.level,
      duration: program.duration,
    }));
  }
  return projected;
}

async function getPublicById(name, id, lang) {
  const config = getConfig(name);
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound();
  let builder = config.model.findOne({ _id: id, status: "published" });
  for (const populate of config.populate || []) builder = builder.populate(populate);
  const record = await builder.lean();
  if (!record) throw ApiError.notFound();
  return publicProjection(record, config, normalizeLang(lang));
}

async function comparePrograms(slugs, lang) {
  const unique = [...new Set(slugs)].slice(0, 3);
  if (unique.length < 2) throw ApiError.badRequest("Compare at least two programs.");
  const config = getConfig("programs");
  const records = await Program.find({ slug: { $in: unique }, status: "published" })
    .populate("department", "name slug accentColor")
    .populate("careers", "title sector")
    .lean();
  if (records.length !== unique.length) throw ApiError.notFound("One or more programs are not available.");
  const order = new Map(unique.map((slug, index) => [slug, index]));
  records.sort((a, b) => order.get(a.slug) - order.get(b.slug));
  return { items: records.map((record) => publicProjection(record, config, normalizeLang(lang))) };
}

async function reorderItems(name, ids) {
  const config = getConfig(name);
  const operations = ids.map((id, index) => ({
    updateOne: { filter: { _id: id }, update: { $set: { order: index } } },
  }));
  if (operations.length) await config.model.bulkWrite(operations);
  await revalidate(config.tags);
  return { reordered: ids.length };
}

module.exports = {
  configs,
  listAdmin,
  getAdmin,
  create,
  update,
  changeStatus,
  remove,
  listPublic,
  getPublicBySlug,
  getPublicById,
  comparePrograms,
  publicProjection,
  getConfig,
  dependencyList,
  scopeFilter,
  reorderItems,
};
