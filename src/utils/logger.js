const AuditLog = require("../models/AuditLog");

const logAudit = async ({ req, organization, user, action, success, meta }) => {
  try {
    await AuditLog.create({
      organization: organization || undefined,
      user: user || undefined,
      action,
      success,
      ip: req?.ip,
      userAgent: req?.headers["user-agent"],
      meta
    });
  } catch (err) {
    console.error("Failed to write audit log:", err.message);
  }
};

module.exports = { logAudit };
