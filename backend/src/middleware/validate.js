const { validationResult } = require('express-validator');

/**
 * Middleware to handle express-validator validation errors
 * Must be used after express-validator chain
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array().map(err => ({
        field: err.param || err.path,
        message: err.msg
      }))
    });
  }
  next();
}

module.exports = validate;
