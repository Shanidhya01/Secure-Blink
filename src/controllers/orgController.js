const Organization = require("../models/Organization");

const getMyOrganization = async (req, res) => {
  try {
    const org = await Organization.findById(req.user.organizationId);
    if (!org) return res.status(404).json({ message: "Organization not found" });
    res.json(org);
  } catch (err) {
    console.error("Get org error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { getMyOrganization };
