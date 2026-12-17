const asyncHandler = require("../../utils/asyncHandler");
const facultyService = require("../../services/faculty.service");
const mediaService = require("../../services/media.service");
const messageService = require("../../services/message.service");
const userService = require("../../services/user.service");
const statsService = require("../../services/stats.service");
const dashboardService = require("../../services/dashboard.service");
const qrService = require("../../services/qr.service");
const AuditLog = require("../../models/AuditLog");
const ApiError = require("../../utils/ApiError");
const { buildMeta } = require("../../utils/pagination");

async function facultyDetail(req, res) {
  const data = await facultyService.getAdminFaculty();
  res.json({ success: true, data });
}

async function facultySave(req, res) {
  const data = await facultyService.saveFaculty(req.body, req.user);
  req.audit = { action: "update", resource: "faculty", resourceId: data._id, summary: "Faculty information updated" };
  res.json({ success: true, data });
}

function localizedFromForm(body, prefix) {
  const output = { fr: "", ar: "", en: "" };
  for (const lang of ["fr", "ar", "en"]) {
    output[lang] = body[`${prefix}[${lang}]`] ?? body[`${prefix}.${lang}`] ?? "";
  }
  return output;
}

async function uploadMedia(req, res) {
  if (!req.file) throw ApiError.badRequest("No file uploaded.");
  if (!String(req.file.mimetype).startsWith("image/")) {
    throw ApiError.unsupportedMedia("The media endpoint accepts images only.");
  }
  const alt = localizedFromForm(req.body, "alt");
  const data = await mediaService.storeImage(req.file, req.user, {
    alt,
    rights: { holder: req.body["rights[holder]"] || "", license: req.body["rights[license]"] || "" },
  });
  req.audit = { action: "create", resource: "media", resourceId: data._id, summary: `Uploaded ${data.filename}` };
  res.status(201).json({ success: true, data });
}

async function uploadFile(req, res) {
  if (!req.file) throw ApiError.badRequest("No file uploaded.");
  if (req.file.mimetype !== "application/pdf") {
    throw ApiError.unsupportedMedia("The files endpoint accepts PDF documents only.");
  }
  const data = await mediaService.storeDocument(req.file, req.user, {
    rights: { holder: req.body["rights[holder]"] || "", license: req.body["rights[license]"] || "" },
  });
  req.audit = { action: "create", resource: "media", resourceId: data._id, summary: `Uploaded ${data.filename}` };
  res.status(201).json({ success: true, data });
}

async function mediaList(req, res) {
  const result = await mediaService.listMedia(req.query, req.user);
  res.json({ success: true, data: result.items, meta: result.meta });
}

async function mediaUpdate(req, res) {
  const data = await mediaService.updateMedia(req.params.id, req.body, req.user);
  req.audit = { action: "update", resource: "media", resourceId: req.params.id, summary: "Media metadata updated" };
  res.json({ success: true, data });
}

async function mediaDelete(req, res) {
  const data = await mediaService.deleteMedia(req.params.id);
  req.audit = { action: "delete", resource: "media", resourceId: req.params.id, summary: "Media deleted" };
  res.json({ success: true, data });
}

async function messageList(req, res) {
  const result = await messageService.listMessages(req.query, req.user);
  res.json({ success: true, data: result.items, meta: result.meta });
}

async function messageDetail(req, res) {
  const data = await messageService.getMessage(req.params.id, req.user);
  res.json({ success: true, data });
}

async function messageUpdate(req, res) {
  const data = await messageService.updateMessage(req.params.id, req.body, req.user);
  req.audit = { action: "update", resource: "message", resourceId: req.params.id, summary: `Message marked ${req.body.status}` };
  res.json({ success: true, data });
}

async function messageDelete(req, res) {
  const data = await messageService.deleteMessage(req.params.id);
  req.audit = { action: "delete", resource: "message", resourceId: req.params.id, summary: "Message deleted" };
  res.json({ success: true, data });
}

async function userList(req, res) {
  const result = await userService.listUsers(req.query);
  res.json({ success: true, data: result.items, meta: result.meta });
}

async function userDetail(req, res) {
  const data = await userService.getUser(req.params.id);
  res.json({ success: true, data });
}

async function userCreate(req, res) {
  const data = await userService.createUser(req.body);
  req.audit = { action: "user_change", resource: "user", resourceId: data.id, summary: `Created user ${data.email}` };
  res.status(201).json({ success: true, data });
}

async function userUpdate(req, res) {
  const data = await userService.updateUser(req.params.id, req.body);
  req.audit = { action: "user_change", resource: "user", resourceId: req.params.id, summary: `Updated user ${data.email}` };
  res.json({ success: true, data });
}

async function userStatus(req, res) {
  const data = await userService.setUserStatus(req.params.id, req.body.active, req.user);
  req.audit = {
    action: "user_change",
    resource: "user",
    resourceId: req.params.id,
    summary: `${req.body.active ? "Activated" : "Deactivated"} user ${data.email}`,
  };
  res.json({ success: true, data });
}

async function resetUserPassword(req, res) {
  const data = await userService.sendUserReset(req.params.id);
  req.audit = { action: "user_change", resource: "user", resourceId: req.params.id, summary: "Sent a password reset link" };
  res.json({ success: true, data });
}

async function statsOverview(req, res) {
  res.json({ success: true, data: await statsService.overview(req.query) });
}

async function statsTimeseries(req, res) {
  res.json({ success: true, data: await statsService.timeseries(req.query) });
}

async function statsPages(req, res) {
  res.json({ success: true, data: await statsService.pages(req.query) });
}

async function statsBreakdown(req, res) {
  res.json({ success: true, data: await statsService.breakdown(req.query) });
}

async function statsExport(req, res) {
  const csv = await statsService.exportCsv(req.query);
  res.set({
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="statistiques-jpo-${new Date().toISOString().slice(0, 10)}.csv"`,
  });
  res.send(csv);
}

async function auditList(req, res) {
  const filter = {};
  if (req.query.userId) filter.userId = req.query.userId;
  if (req.query.action) filter.action = req.query.action;
  if (req.query.resource) filter.resource = req.query.resource;
  if (req.query.from || req.query.to) {
    filter.createdAt = {};
    if (req.query.from) filter.createdAt.$gte = req.query.from;
    if (req.query.to) filter.createdAt.$lte = req.query.to;
  }
  const [items, total] = await Promise.all([
    AuditLog.find(filter)
      .sort(req.query.sort || "-createdAt")
      .skip((req.query.page - 1) * req.query.limit)
      .limit(req.query.limit)
      .populate("userId", "name email role")
      .lean(),
    AuditLog.countDocuments(filter),
  ]);
  res.json({
    success: true,
    data: items.map((entry) => ({ ...entry, id: String(entry._id) })),
    meta: buildMeta(total, req.query.page, req.query.limit),
  });
}

async function dashboard(req, res) {
  res.json({ success: true, data: await dashboardService.getDashboard(req.user) });
}

async function qr(req, res) {
  const result = await qrService.generateQr(req.query);
  res.set({
    "Content-Type": result.contentType,
    "Content-Disposition": `attachment; filename="portail-jpo-qr.${req.query.format === "svg" ? "svg" : "png"}"`,
    "Cache-Control": "no-store",
    "X-QR-Target": result.target,
  });
  res.send(result.buffer);
}

const handlers = {
  facultyDetail,
  facultySave,
  uploadMedia,
  uploadFile,
  mediaList,
  mediaUpdate,
  mediaDelete,
  messageList,
  messageDetail,
  messageUpdate,
  messageDelete,
  userList,
  userDetail,
  userCreate,
  userUpdate,
  userStatus,
  resetUserPassword,
  statsOverview,
  statsTimeseries,
  statsPages,
  statsBreakdown,
  statsExport,
  auditList,
  dashboard,
  qr,
};

module.exports = Object.fromEntries(
  Object.entries(handlers).map(([name, handler]) => [name, asyncHandler(handler)])
);
