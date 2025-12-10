const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization"
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    action: { type: String, required: true },
    success: { type: Boolean, default: true },
    ip: String,
    userAgent: String,
    meta: mongoose.Schema.Types.Mixed
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
