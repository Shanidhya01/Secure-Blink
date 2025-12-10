const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/auth");
const { requireRole } = require("../middleware/role");
const validate = require("../middleware/validate");
const { listUsers, updateUserRole } = require("../controllers/userController");

const router = express.Router();

router.use(auth);
router.use(requireRole("admin"));

router.get("/", listUsers);

router.patch(
  "/:userId/role",
  [body("role").notEmpty()],
  validate,
  updateUserRole
);

module.exports = router;
