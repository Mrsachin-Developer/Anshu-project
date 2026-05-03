const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login, firebaseAuth, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post(
    '/register',
    [
      body('name').notEmpty().trim().withMessage('Name is required'),
      body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
      body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
      body('role').optional().isIn(['admin', 'faculty', 'student']).withMessage('Invalid role')
    ],
    validate,
    register
);

router.post(
    '/login',
    [
      body('email').isEmail().normalizeEmail(),
      body('password').notEmpty()
    ],
    validate,
    login
);

router.post(
    '/firebase',
    [
      body('firebaseToken').notEmpty().withMessage('Firebase token required')
    ],
    validate,
    firebaseAuth
);

router.get('/me', protect, getMe);

module.exports = router;