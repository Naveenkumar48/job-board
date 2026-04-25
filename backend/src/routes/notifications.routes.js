const express = require('express');
const router = express.Router();
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const verifyJWT = require('../middleware/verifyJWT');
const { getAll, markAsRead } = require('../controllers/notifications.controller');

const notificationIdParam = [
  param('id').isUUID().withMessage('Invalid notification ID')
];

// Routes (all authenticated)
router.get('/', verifyJWT, getAll);

router.patch('/:id/read',
  verifyJWT,
  notificationIdParam,
  validate,
  markAsRead
);

module.exports = router;
