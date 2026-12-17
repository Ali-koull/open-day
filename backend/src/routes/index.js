const express = require("express");
const publicRoutes = require("./public");
const authRoutes = require("./auth");
const adminRoutes = require("./admin");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/public", publicRoutes);
router.use("/", publicRoutes);

module.exports = router;
