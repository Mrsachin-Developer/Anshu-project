const admin = require("../config/firebase");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { error } = require("../utils/apiResponse");
const logger = require("../utils/logger");

/**
 * protect — Verifies JWT (internal) or Firebase token (Google OAuth)
 */
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return error(res, "No token provided", 401);
  }

  const token = authHeader.split(" ")[1];

  try {
    // Try JWT first
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id)
        .select("-password")
        .populate("enrolledClasses");
      if (!req.user || !req.user.isActive)
        return error(res, "User not found or inactive", 401);
    } catch {
      // Fallback to Firebase token
      const decoded = await admin.auth().verifyIdToken(token);
      req.user = await User.findOne({ firebaseUid: decoded.uid }).populate(
        "enrolledClasses",
      );
      if (!req.user) return error(res, "User not registered in system", 401);
      if (!req.user.isActive) return error(res, "Account deactivated", 401);
    }

    req.user.lastLogin = new Date();
    await req.user.save({ validateBeforeSave: false });
    next();
  } catch (err) {
    logger.error(`Auth middleware error: ${err.message}`);
    return error(res, "Invalid or expired token", 401);
  }
};

/**
 * authorize — Role-Based Access Control
 * Usage: authorize('admin', 'faculty')
 */
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return error(
        res,
        `Role '${req.user.role}' is not authorized for this action`,
        403,
      );
    }
    next();
  };

module.exports = { protect, authorize };
