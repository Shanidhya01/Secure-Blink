const ApiKey = require("../models/ApiKey");
const generateApiKey = require("../utils/generateApiKey");
const { logAudit } = require("../utils/logger");

const createApiKey = async (req, res) => {
  const { name } = req.body;

  try {
    const rawKey = generateApiKey();

    const doc = await ApiKey.create({
      name,
      key: rawKey,
      organization: req.user.organizationId
    });

    await logAudit({
      req,
      organization: req.user.organizationId,
      user: req.user.id,
      action: "apiKey.create",
      success: true,
      meta: { apiKeyId: doc._id }
    });

    // Return rawKey once; not stored hashed in this demo.
    res.status(201).json({
      id: doc._id,
      name: doc.name,
      key: rawKey,
      createdAt: doc.createdAt
    });
  } catch (err) {
    console.error("Create API key error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

const listApiKeys = async (req, res) => {
  try {
    const keys = await ApiKey.find({ organization: req.user.organizationId }).select(
      "-key"
    );
    res.json(keys);
  } catch (err) {
    console.error("List API keys error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

const revokeApiKey = async (req, res) => {
  const { id } = req.params;

  try {
    const apiKey = await ApiKey.findOne({
      _id: id,
      organization: req.user.organizationId
    });

    if (!apiKey) {
      return res.status(404).json({ message: "API key not found for your org" });
    }

    apiKey.isActive = false;
    await apiKey.save();

    await logAudit({
      req,
      organization: req.user.organizationId,
      user: req.user.id,
      action: "apiKey.revoke",
      success: true,
      meta: { apiKeyId: id }
    });

    res.json({ message: "API key revoked" });
  } catch (err) {
    console.error("Revoke API key error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createApiKey, listApiKeys, revokeApiKey };
