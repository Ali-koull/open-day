const express = require("express");
const { authenticate, requireAdmin, requireManager } = require("../../middleware/auth");
const auditTrail = require("../../middleware/audit");
const validate = require("../../middleware/validate");
const { mutationLimiter } = require("../../middleware/rateLimit");
const content = require("../../controllers/admin/content.controller");
const admin = require("../../controllers/admin/admin.controller");
const { uploadSingle } = require("../../middleware/upload");
const v = require("../../validators");

const router = express.Router();

router.use(authenticate, requireManager, auditTrail, mutationLimiter);

router.get("/dashboard", admin.dashboard);

router.get("/faculty", admin.facultyDetail);
router.put("/faculty", requireAdmin, validate({ body: v.facultySave }), admin.facultySave);

const contentResources = {
  departments: { create: v.departmentCreate, update: v.departmentUpdate, list: v.adminListQuery, writeAdmin: true },
  programs: { create: v.programCreate, update: v.programUpdate, list: v.adminListQuery },
  careers: { create: v.careerCreate, update: v.careerUpdate, list: v.adminListQuery },
  events: { create: v.eventCreate, update: v.eventUpdate, list: v.adminListQuery },
  resources: { create: v.resourceCreate, update: v.resourceUpdate, list: v.adminListQuery },
  faqs: { create: v.faqCreate, update: v.faqUpdate, list: v.adminListQuery, writeAdmin: true, reorder: true },
  news: { create: v.newsCreate, update: v.newsUpdate, list: v.adminListQuery, writeAdmin: true },
};

for (const [resource, schemas] of Object.entries(contentResources)) {
  router.get(`/${resource}`, validate({ query: schemas.list }), content.list(resource));
  if (schemas.reorder) {
    router.patch(`/${resource}/reorder`, requireAdmin, validate({ body: v.reorder }), content.reorder(resource));
  }
  router.get(`/${resource}/:id`, validate({ params: v.idParams }), content.detail(resource));
  const writeGuards = [schemas.writeAdmin ? requireAdmin : (req, res, next) => next()];
  router.post(`/${resource}`, ...writeGuards, validate({ body: schemas.create }), content.create(resource));
  router.put(
    `/${resource}/:id`,
    ...writeGuards,
    validate({ params: v.idParams, body: schemas.update }),
    content.update(resource)
  );
  router.patch(
    `/${resource}/:id/status`,
    ...writeGuards,
    validate({ params: v.idParams, body: v.statusAction }),
    content.changeStatus(resource)
  );
  router.delete(`/${resource}/:id`, requireAdmin, validate({ params: v.idParams }), content.remove(resource));
}

router.get(
  "/orientation/questions",
  requireAdmin,
  validate({ query: v.adminListQuery }),
  content.list("questions")
);
router.get("/orientation/questions/:id", requireAdmin, validate({ params: v.idParams }), content.detail("questions"));
router.post("/orientation/questions", requireAdmin, validate({ body: v.questionCreate }), content.create("questions"));
router.put(
  "/orientation/questions/:id",
  requireAdmin,
  validate({ params: v.idParams, body: v.questionUpdate }),
  content.update("questions")
);
router.patch(
  "/orientation/questions/reorder",
  requireAdmin,
  validate({ body: v.reorder }),
  content.reorder("questions")
);
router.delete(
  "/orientation/questions/:id",
  requireAdmin,
  validate({ params: v.idParams }),
  content.remove("questions")
);

router.get("/media", validate({ query: v.mediaQuery }), admin.mediaList);
router.post("/media", uploadSingle, admin.uploadMedia);
router.post("/files", uploadSingle, admin.uploadFile);
router.put("/media/:id", validate({ params: v.idParams, body: v.mediaUpdate }), admin.mediaUpdate);
router.delete("/media/:id", requireAdmin, validate({ params: v.idParams }), admin.mediaDelete);

router.get("/messages", validate({ query: v.messageQuery }), admin.messageList);
router.get("/messages/:id", validate({ params: v.idParams }), admin.messageDetail);
router.patch(
  "/messages/:id",
  validate({ params: v.idParams, body: v.messageUpdate }),
  admin.messageUpdate
);
router.delete("/messages/:id", requireAdmin, validate({ params: v.idParams }), admin.messageDelete);

router.get("/users", requireAdmin, validate({ query: v.userQuery }), admin.userList);
router.get("/users/:id", requireAdmin, validate({ params: v.idParams }), admin.userDetail);
router.post("/users", requireAdmin, validate({ body: v.userCreate }), admin.userCreate);
router.put("/users/:id", requireAdmin, validate({ params: v.idParams, body: v.userUpdate }), admin.userUpdate);
router.patch(
  "/users/:id/status",
  requireAdmin,
  validate({ params: v.idParams, body: v.userStatus }),
  admin.userStatus
);
router.post(
  "/users/:id/reset-password",
  requireAdmin,
  validate({ params: v.idParams }),
  admin.resetUserPassword
);

router.get("/stats/overview", requireAdmin, validate({ query: v.statsQuery }), admin.statsOverview);
router.get("/stats/timeseries", requireAdmin, validate({ query: v.timeseriesQuery }), admin.statsTimeseries);
router.get("/stats/pages", requireAdmin, validate({ query: v.pagesQuery }), admin.statsPages);
router.get("/stats/breakdown", requireAdmin, validate({ query: v.breakdownQuery }), admin.statsBreakdown);
router.get("/stats/export", requireAdmin, validate({ query: v.statsQuery }), admin.statsExport);
router.get("/audit-logs", requireAdmin, validate({ query: v.auditQuery }), admin.auditList);
router.get("/qr", requireAdmin, validate({ query: v.qrQuery }), admin.qr);

module.exports = router;
