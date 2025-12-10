const { logAudit } = require("../utils/logger");

const requireRole = (...allowedRoles) => {
  return async (req, res, next) => {
    const role = req.user?.role;
    if (!role || !allowedRoles.includes(role)) {
      await logAudit({
        req,
        organization: req.user?.organizationId,
        user: req.user?.id,
        action: "rbac.denied",
        success: false,
        meta: { role, allowedRoles }
      });
      return res.status(403).json({ message: "Forbidden: insufficient role" });
    }
    next();
  };
};

module.exports = { requireRole };
