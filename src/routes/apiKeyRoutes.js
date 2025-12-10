const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/auth");
const { requireRole } = require("../middleware/role");
const validate = require("../middleware/validate");
const {
  createApiKey,
  listApiKeys,
  revokeApiKey
} = require("../controllers/apiKeyController");

const router = express.Router();

router.use(auth);
router.use(requireRole("admin"));

router.get("/", listApiKeys);

router.post("/", [body("name").notEmpty()], validate, createApiKey);

router.patch("/:id/revoke", revokeApiKey);

module.exports = router;
