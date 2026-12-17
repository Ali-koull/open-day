const express = require("express");
const { authenticate } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { loginLimiter } = require("../middleware/rateLimit");
const controller = require("../controllers/auth.controller");
const validators = require("../validators");

const router = express.Router();

router.post("/login", loginLimiter, validate({ body: validators.login }), controller.login);
router.post("/refresh", validate({ body: validators.refresh }), controller.refresh);
router.post("/logout", authenticate, controller.logout);

router.get("/me", authenticate, controller.me);
router.patch(
  "/me",
  authenticate,
  validate({ body: validators.profileUpdate }),
  controller.updateProfile
);
router.patch(
  "/me/password",
  authenticate,
  validate({ body: validators.changePassword }),
  controller.changePassword
);

router.post("/forgot-password", loginLimiter, validate({ body: validators.forgotPassword }), controller.forgotPassword);
router.post("/reset-password", validate({ body: validators.resetPassword }), controller.resetPassword);

module.exports = router;
