const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result
    .array({ onlyFirstError: true })
    .map(({ path, msg }) => ({ field: path, message: msg }));

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors,
  });
};

module.exports = validate;