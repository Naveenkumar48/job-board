const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const rateLimit = require('../middleware/rateLimit');
const verifyJWT = require('../middleware/verifyJWT');
const { register, login, refresh, logout, me } = require('../controllers/auth.controller');

// Validation rules
const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('full_name').trim().notEmpty().withMessage('Full name required'),
  body('role').isIn(['candidate', 'recruiter']).withMessage('Role must be candidate or recruiter')
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required')
];

const refreshValidation = [
  body('refreshToken').notEmpty().withMessage('Refresh token required')
];

// Routes
router.post('/register', rateLimit.authLimiter, registerValidation, validate, register);
router.post('/login', rateLimit.authLimiter, loginValidation, validate, login);
router.post('/refresh', rateLimit.authLimiter, refreshValidation, validate, refresh);
router.post('/logout', verifyJWT, logout);
router.get('/me', verifyJWT, me);

module.exports = router;
