// Central error handling middleware
function errorHandler(err, req, res, next) {
  console.error(err); // Log error for debugging

  // Default status code and message
  let status = 500;
  let message = 'Internal server error';

  // Handle specific errors
  if (err.code === '23505') { // Unique violation (PostgreSQL)
    status = 409;
    message = 'Conflict: Resource already exists';
  } else if (err.code === '23503') { // Foreign key violation
    status = 404;
    message = 'Not Found: Related resource not found';
  } else if (err.isJoi) { // Joi validation error
    status = 422;
    message = err.details[0].message;
  } else if (err.status) { // Custom status set by application
    status = err.status;
    message = err.message;
  } else if (err.message) {
    message = err.message;
  }

  // In development, send the error details; in production, keep it generic
  if (process.env.NODE_ENV === 'development') {
    res.status(status).json({ error: message, stack: err.stack });
  } else {
    res.status(status).json({ error: message });
  }
}

module.exports = errorHandler;