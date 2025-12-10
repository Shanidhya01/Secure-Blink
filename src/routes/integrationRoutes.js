const express = require("express");
const apiKeyAuth = require("../middleware/apiKeyAuth");
const { getProjects } = require("../controllers/projectController");

const router = express.Router();

router.get("/projects", apiKeyAuth, getProjects);

module.exports = router;
