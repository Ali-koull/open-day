const asyncHandler = require("../../utils/asyncHandler");
const contentService = require("../../services/content.service");
const facultyService = require("../../services/faculty.service");
const orientationService = require("../../services/orientation.service");
const messageService = require("../../services/message.service");
const statsService = require("../../services/stats.service");
const qrService = require("../../services/qr.service");
const mongoose = require("mongoose");

function list(resource) {
  return asyncHandler(async function listHandler(req, res) {
    const result = await contentService.listPublic(resource, req.query);
    res.json({ success: true, data: result.items, meta: result.meta, lang: result.lang });
  });
}

function detail(resource) {
  return asyncHandler(async function detailHandler(req, res) {
    const item = await contentService.getPublicBySlug(resource, req.params.slug, req.query.lang);
    res.json({ success: true, data: item });
  });
}

const eventDetail = asyncHandler(async function eventDetailHandler(req, res) {
  const item = await contentService.getPublicById("events", req.params.id, req.query.lang);
  res.json({ success: true, data: item });
});

const compare = asyncHandler(async function compareHandler(req, res) {
  const result = await contentService.comparePrograms(req.query.slugs, req.query.lang);
  res.json({ success: true, data: result.items });
});

const faculty = asyncHandler(async function facultyHandler(req, res) {
  const item = await facultyService.getPublicFaculty(req.query.lang);
  res.json({ success: true, data: item });
});

const questionnaire = asyncHandler(async function questionnaireHandler(req, res) {
  const data = await orientationService.getQuestionnaire(req.query.lang);
  res.json({ success: true, data });
});

const submitOrientation = asyncHandler(async function submitOrientationHandler(req, res) {
  const data = await orientationService.submitOrientation(req.body.answers, req.query.lang);
  res.status(201).json({ success: true, data });
});

const contact = asyncHandler(async function contactHandler(req, res) {
  const data = await messageService.submitContact(req.body);
  res.status(201).json({ success: true, data });
});

const pageview = asyncHandler(async function pageviewHandler(req, res) {
  await statsService.recordPageView(req.body);
  res.status(204).end();
});

const qr = asyncHandler(async function qrHandler(req, res) {
  const result = await qrService.generateQr(req.query);
  if (req.query.src === "qr") await statsService.recordQrScan();
  res.set({
    "Content-Type": result.contentType,
    "Content-Disposition": `inline; filename="portail-jpo-qr.${req.query.format === "svg" ? "svg" : "png"}"`,
    "Cache-Control": "public, max-age=86400",
    "X-QR-Target": result.target,
  });
  res.send(result.buffer);
});

const health = asyncHandler(async function healthHandler(req, res) {
  const db = mongoose.connection.readyState === 1 ? "up" : "down";
  res.json({ success: true, data: { status: db === "up" ? "ok" : "degraded", db } });
});

module.exports = {
  list,
  detail,
  eventDetail,
  compare,
  faculty,
  questionnaire,
  submitOrientation,
  contact,
  pageview,
  qr,
  health,
};
