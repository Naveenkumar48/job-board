const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const verifyJWT = require('../middleware/verifyJWT');
const { getPresignedUrl } = require('../controllers/uploads.controller');

const presignValidation = [
  body('filename').trim().notEmpty().withMessage('Filename is required'),
  body('contentType').trim().notEmpty().withMessage('Content type is required')
];

router.post('/presign',
  verifyJWT,
  presignValidation,
  validate,
  getPresignedUrl
);

module.exports = router;
