const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const verifyJWT = require('../middleware/verifyJWT');
const roleCheck = require('../middleware/roleCheck');
const { getAll, updateRole, deleteUser, getProfile, updateProfile } = require('../controllers/users.controller');

// Validation rules
const updateRoleValidation = [
  param('id').isUUID().withMessage('Invalid user ID'),
  body('role').isIn(['candidate', 'recruiter', 'admin']).withMessage('Invalid role')
];

const updateProfileValidation = [
  body('full_name').optional().trim().notEmpty().withMessage('Full name cannot be empty'),
  body('avatar_url').optional().trim().isURL().withMessage('Invalid URL format')
];

const userIdParam = [
  param('id').isUUID().withMessage('Invalid user ID')
];

// Admin routes
router.get('/',
  verifyJWT,
  roleCheck('admin'),
  getAll
);

router.patch('/:id/role',
  verifyJWT,
  roleCheck('admin'),
  updateRoleValidation,
  validate,
  updateRole
);

router.delete('/:id',
  verifyJWT,
  roleCheck('admin'),
  userIdParam,
  validate,
  deleteUser
);

// Authenticated user routes
router.get('/profile',
  verifyJWT,
  getProfile
);

router.put('/profile',
  verifyJWT,
  updateProfileValidation,
  validate,
  updateProfile
);

module.exports = router;
