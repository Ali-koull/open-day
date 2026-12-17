const express = require("express");
const validate = require("../../middleware/validate");
const { contactLimiter, orientationLimiter, statsLimiter, publicReadLimiter } = require("../../middleware/rateLimit");
const controller = require("../../controllers/public/content.controller");
const v = require("../../validators");

const router = express.Router();

router.use(publicReadLimiter);
router.use((req, res, next) => {
  if (req.method === "GET" && req.path !== "/health" && req.path !== "/qr") {
    res.set("Cache-Control", "public, max-age=60");
  }
  next();
});

router.get("/health", controller.health);
router.get("/faculty", controller.faculty);
router.get("/qr", validate({ query: v.qrQuery }), controller.qr);

router.get("/programs/compare", validate({ query: v.compareQuery }), controller.compare);
for (const resource of ["departments", "programs", "careers", "events", "resources", "faqs", "news"]) {
  router.get(`/${resource}`, validate({ query: v.publicListQuery }), controller.list(resource));
}

router.get("/events/:id", validate({ params: v.idParams, query: v.publicListQuery.pick({ lang: true }) }), controller.eventDetail);
for (const resource of ["departments", "programs", "careers", "resources", "faqs", "news"]) {
  router.get(
    `/${resource}/:slug`,
    validate({ params: v.slugParams, query: v.publicListQuery.pick({ lang: true }) }),
    controller.detail(resource)
  );
}

router.get(
  "/orientation/questionnaire",
  validate({ query: v.publicListQuery.pick({ lang: true }) }),
  controller.questionnaire
);
router.post("/orientation/submit", orientationLimiter, validate({ body: v.orientationSubmit }), controller.submitOrientation);
router.post("/contact", contactLimiter, validate({ body: v.contact }), controller.contact);
router.post("/stats/pageview", statsLimiter, validate({ body: v.pageview }), controller.pageview);

module.exports = router;
