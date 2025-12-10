const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Organization = require("../models/Organization");
const { logAudit } = require("../utils/logger");

const register = async (req, res) => {
  const { email, password, organizationName } = req.body;

  try {
    let org = await Organization.findOne({ name: organizationName });
    if (!org) {
      org = await Organization.create({ name: organizationName });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Email already in use" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // First user of the org becomes admin by default
    const isFirstUser = (await User.countDocuments({ organization: org._id })) === 0;

    const user = await User.create({
      email,
      passwordHash,
      organization: org._id,
      role: isFirstUser ? "admin" : "user"
    });

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
        organizationId: org._id
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
    );

    await logAudit({
      req,
      organization: org._id,
      user: user._id,
      action: "auth.register",
      success: true,
      meta: {}
    });

    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        organizationId: org._id
      }
    });
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).populate("organization");
    const orgId = user?.organization?._id;

    if (!user) {
      await logAudit({
        req,
        action: "auth.login",
        success: false,
        meta: { email, reason: "user_not_found" }
      });
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      await logAudit({
        req,
        organization: orgId,
        user: user._id,
        action: "auth.login",
        success: false,
        meta: { email, reason: "wrong_password" }
      });
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
        organizationId: orgId
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
    );

    await logAudit({
      req,
      organization: orgId,
      user: user._id,
      action: "auth.login",
      success: true,
      meta: {}
    });

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        organizationId: orgId
      }
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { register, login };
