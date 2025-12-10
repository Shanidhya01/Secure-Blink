const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/auth");
const { requireRole } = require("../middleware/role");
const validate = require("../middleware/validate");
const { createProject, getProjects } = require("../controllers/projectController");

const router = express.Router();

router.use(auth);

router.get("/", getProjects);

router.post(
  "/",
  [body("name").notEmpty()],
  validate,
  requireRole("manager", "admin"),
  createProject
);

module.exports = router;
