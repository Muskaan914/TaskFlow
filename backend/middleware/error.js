const AppError = require('../utils/AppError');
const env = require('../config/env');

function notFound(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message;
  let details = err.details;

  if (err.code === 11000) {
    status = 409;
    message = 'An account with this email already exists.';
  } else if (err.name === 'ValidationError') {
    status = 400;
    details = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    message = 'Validation failed.';
  } else if (err.name === 'CastError') {
    status = 404;
    message = 'Resource not found.';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body.';
  } else if (!err.isOperational) {
    // Never leak internals for unexpected errors
    if (!env.isProd || env.nodeEnv !== 'test') console.error(err);
    status = status >= 400 && status < 500 ? status : 500;
    message = status === 500 ? 'Something went wrong on our side.' : message;
  }

  res.status(status).json({ success: false, message, ...(details ? { errors: details } : {}) });
}

module.exports = { notFound, errorHandler };
