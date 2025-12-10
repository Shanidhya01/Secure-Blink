const express = require("express");
const auth = require("../middleware/auth");
const { getMyOrganization } = require("../controllers/orgController");

const router = express.Router();

router.use(auth);

router.get("/me", getMyOrganization);

module.exports = router;
