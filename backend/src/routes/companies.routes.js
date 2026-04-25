const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const verifyJWT = require('../middleware/verifyJWT');
const roleCheck = require('../middleware/roleCheck');
const { create, getAll, getById, update } = require('../controllers/companies.controller');

// Validation rules
const companyValidation = [
  body('name').trim().notEmpty().withMessage('Company name is required'),
  body('logo_url').optional().trim().isURL().withMessage('Invalid logo URL'),
  body('website').optional().trim().isURL().withMessage('Invalid website URL')
];

const companyIdParam = [
  param('id').isUUID().withMessage('Invalid company ID')
];

// Public routes
router.get('/', getAll);
router.get('/:id', companyIdParam, validate, getById);

// Protected routes (recruiter|admin)
router.post('/',
  verifyJWT,
  roleCheck('recruiter', 'admin'),
  companyValidation,
  validate,
  create
);

router.put('/:id',
  verifyJWT,
  roleCheck('recruiter', 'admin'),
  companyIdParam,
  validate,
  companyValidation.map(rule => rule.optional()),
  validate,
  update
);

module.exports = router;
