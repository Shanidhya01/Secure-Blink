const ApiKey = require("../models/ApiKey");
const { logAudit } = require("../utils/logger");

const apiKeyAuth = async (req, res, next) => {
  const key = req.header("x-api-key");
  if (!key) {
    return res.status(401).json({ message: "Missing x-api-key header" });
  }

  try {
    const apiKeyDoc = await ApiKey.findOne({ key, isActive: true }).populate(
      "organization"
    );
    if (!apiKeyDoc) {
      await logAudit({
        req,
        action: "apiKey.invalid",
        success: false,
        meta: {}
      });
      return res.status(401).json({ message: "Invalid or inactive API key" });
    }

    apiKeyDoc.lastUsedAt = new Date();
    await apiKeyDoc.save();

    req.apiKey = apiKeyDoc;
    req.organizationId = apiKeyDoc.organization._id;
    req.authType = "apiKey";

    await logAudit({
      req,
      organization: apiKeyDoc.organization._id,
      action: "apiKey.used",
      success: true,
      meta: { apiKeyId: apiKeyDoc._id, name: apiKeyDoc.name }
    });

    next();
  } catch (err) {
    console.error("API key auth error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = apiKeyAuth;
