const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const verifyJWT = require('../middleware/verifyJWT');
const roleCheck = require('../middleware/roleCheck');
const { create, getAll, getById, update, deleteJob, updateStatus } = require('../controllers/jobs.controller');

// Validation rules for job creation/update
const jobValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('job_type').isIn(['full-time', 'part-time', 'contract', 'internship', 'remote']).withMessage('Invalid job type'),
  body('salary_min').optional().isInt({ min: 0 }).withMessage('Salary min must be a positive integer'),
  body('salary_max').optional().isInt({ min: 0 }).withMessage('Salary max must be a positive integer'),
  body('experience_level').optional().isIn(['entry', 'mid', 'senior', 'lead']).withMessage('Invalid experience level'),
  body('status').optional().isIn(['open', 'closed', 'draft']).withMessage('Invalid status'),
  body('deadline').optional().isISO8601().withMessage('Invalid date format'),
  body('company_id').trim().notEmpty().withMessage('Company ID is required')
];

// Custom validation for salary range
const salaryRangeValidation = body('salary_max').custom((value, { req }) => {
  if (value && req.body.salary_min && parseInt(value) < parseInt(req.body.salary_min)) {
    throw new Error('Salary max must be greater than or equal to salary min');
  }
  return true;
});

// Public routes
router.get('/', getAll);
router.get('/:id',
  param('id').isUUID().withMessage('Invalid job ID'),
  validate,
  getById
);

// Protected routes (recruiter|admin)
router.post('/',
  verifyJWT,
  roleCheck('recruiter', 'admin'),
  jobValidation,
  salaryRangeValidation,
  validate,
  create
);

router.put('/:id',
  verifyJWT,
  roleCheck('recruiter', 'admin'),
  param('id').isUUID().withMessage('Invalid job ID'),
  jobValidation.map(rule => rule.optional()),
  salaryRangeValidation,
  validate,
  update
);

router.delete('/:id',
  verifyJWT,
  roleCheck('recruiter', 'admin'),
  param('id').isUUID().withMessage('Invalid job ID'),
  validate,
  deleteJob
);

router.patch('/:id/status',
  verifyJWT,
  roleCheck('recruiter', 'admin'),
  param('id').isUUID().withMessage('Invalid job ID'),
  body('status').isIn(['open', 'closed', 'draft']).withMessage('Invalid status'),
  validate,
  updateStatus
);

module.exports = router;
