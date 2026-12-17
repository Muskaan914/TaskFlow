const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = {};
  for (const e of result.array({ onlyFirstError: true })) errors[e.path] = e.msg;
  throw new AppError('Please correct the highlighted fields.', 400, errors);
}

module.exports = validate;
