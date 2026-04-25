const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const verifyJWT = require('../middleware/verifyJWT');
const roleCheck = require('../middleware/roleCheck');
const { create, getMine, getByJobId, updateStage, getById, deleteApplication, upload } = require('../controllers/applications.controller');

// Validation rules
const createValidation = [
  body('job_id').isUUID().withMessage('Valid job ID required'),
  body('cover_letter').optional().trim()
];

const updateStageValidation = [
  body('stage').isIn(['applied', 'screening', 'interview', 'technical', 'offer', 'rejected', 'hired']).withMessage('Invalid stage'),
  body('notes').optional().trim()
];

// Routes
// Candidate: Create application (with file upload handled in controller)
router.post('/',
  verifyJWT,
  roleCheck('candidate'),
  upload, // multer middleware (already configured with .single('resume'))
  createValidation,
  validate,
  create
);

// Candidate: Get own applications
router.get('/mine',
  verifyJWT,
  roleCheck('candidate'),
  getMine
);

// Recruiter/Admin: Get applications for a job (grouped by stage)
router.get('/job/:jobId',
  verifyJWT,
  roleCheck('recruiter', 'admin'),
  param('jobId').isUUID().withMessage('Invalid job ID'),
  validate,
  getByJobId
);

// Recruiter/Admin: Update application stage
router.patch('/:id/stage',
  verifyJWT,
  roleCheck('recruiter', 'admin'),
  param('id').isUUID().withMessage('Invalid application ID'),
  updateStageValidation,
  validate,
  updateStage
);

// Get application by ID (owner candidate, job recruiter, or admin)
router.get('/:id',
  verifyJWT,
  param('id').isUUID().withMessage('Invalid application ID'),
  validate,
  getById
);

// Delete application (admin or owning candidate)
router.delete('/:id',
  verifyJWT,
  param('id').isUUID().withMessage('Invalid application ID'),
  validate,
  deleteApplication
);

module.exports = router;
