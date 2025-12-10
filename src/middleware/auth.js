const jwt = require("jsonwebtoken");
const { logAudit } = require("../utils/logger");

const auth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing or invalid Authorization header" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: payload.userId,
      role: payload.role,
      organizationId: payload.organizationId
    };
    return next();
  } catch (err) {
    await logAudit({
      req,
      action: "jwt.verify",
      success: false,
      meta: { error: err.message }
    });
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = auth;
