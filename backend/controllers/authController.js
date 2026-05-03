const jwt = require('jsonwebtoken');
const admin = require('../config/firebase');
const User = require('../models/User');
const { success, error } = require('../utils/apiResponse');
const logger = require('../utils/logger');

const generateToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const register = async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;

    if (await User.findOne({ email })) {
      return error(res, 'Email already registered', 400);
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student',
      department
    });

    const token = generateToken(user._id);

    return success(res, { token, user: user.toSafeObject() }, 'Registered successfully', 201);
  } catch (err) {
    logger.error(`Register error: ${err.message}`);
    return error(res, err.message, 500);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return error(res, 'Invalid credentials', 401);
    }

    if (!user.isActive) {
      return error(res, 'Account deactivated', 403);
    }

    const token = generateToken(user._id);

    return success(res, { token, user: user.toSafeObject() }, 'Login successful');
  } catch (err) {
    logger.error(`Login error: ${err.message}`);
    return error(res, err.message, 500);
  }
};

const firebaseAuth = async (req, res) => {
  try {
    const { firebaseToken, role } = req.body;

    const decoded = await admin.auth().verifyIdToken(firebaseToken);
    const { uid, email, name, picture } = decoded;

    let user = await User.findOne({
      $or: [{ firebaseUid: uid }, { email }]
    });

    if (!user) {
      user = await User.create({
        firebaseUid: uid,
        name: name || email.split('@')[0],
        email,
        avatar: picture,
        role: role || 'student'
      });
    } else {
      // Update firebaseUid if not set
      if (!user.firebaseUid) {
        user.firebaseUid = uid;
      }
      // Update role if provided and different
      if (role && user.role !== role) {
        user.role = role;
      }
      // Update avatar if available
      if (picture && picture !== user.avatar) {
        user.avatar = picture;
      }
      await user.save({ validateBeforeSave: false });
    }

    if (!user.isActive) {
      return error(res, 'Account deactivated', 403);
    }

    const token = generateToken(user._id);

    return success(res, { token, user: user.toSafeObject() }, 'Firebase auth successful');
  } catch (err) {
    logger.error(`Firebase auth error: ${err.message}`);
    return error(res, 'Firebase authentication failed', 401);
  }
};

const getMe = async (req, res) => {
  return success(res, req.user.toSafeObject());
};

module.exports = {
  register,
  login,
  firebaseAuth,
  getMe
};