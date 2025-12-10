const User = require("../models/User");
const { logAudit } = require("../utils/logger");

const listUsers = async (req, res) => {
  try {
    const users = await User.find({
      organization: req.user.organizationId
    }).select("-passwordHash");
    res.json(users);
  } catch (err) {
    console.error("List users error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateUserRole = async (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;

  if (!["user", "manager", "admin"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  try {
    const user = await User.findOne({
      _id: userId,
      organization: req.user.organizationId
    });

    if (!user) {
      return res.status(404).json({ message: "User not found in your organization" });
    }

    user.role = role;
    await user.save();

    await logAudit({
      req,
      organization: req.user.organizationId,
      user: req.user.id,
      action: "admin.updateUserRole",
      success: true,
      meta: { targetUserId: userId, newRole: role }
    });

    res.json({ message: "Role updated", user: { id: user._id, role: user.role } });
  } catch (err) {
    console.error("Update user role error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { listUsers, updateUserRole };
