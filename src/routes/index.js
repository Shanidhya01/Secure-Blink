const express = require("express");
const authRoutes = require("./authRoutes");
const projectRoutes = require("./projectRoutes");
const userRoutes = require("./userRoutes");
const orgRoutes = require("./orgRoutes");
const apiKeyRoutes = require("./apiKeyRoutes");
const integrationRoutes = require("./integrationRoutes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/projects", projectRoutes);
router.use("/users", userRoutes);
router.use("/org", orgRoutes);
router.use("/apikeys", apiKeyRoutes);
router.use("/integrations", integrationRoutes);

module.exports = router;
