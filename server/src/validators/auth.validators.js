const { body } = require('express-validator');

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt silently ignores everything beyond 72 bytes

const withinByteLimit = (value) =>
  Buffer.byteLength(value, 'utf8') <= MAX_PASSWORD_BYTES;

const emailRule = () =>
  body('email')
    .isString().withMessage('Email must be a string').bail()
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Enter a valid email address');

const registerRules = [
  body('name')
    .isString().withMessage('Name must be a string').bail()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  emailRule(),
  body('password')
    .isString().withMessage('Password must be a string').bail()
    .isLength({ min: MIN_PASSWORD_LENGTH })
    .withMessage(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
    .bail()
    .custom(withinByteLimit)
    .withMessage(`Password must be at most ${MAX_PASSWORD_BYTES} bytes`),
];

const loginRules = [
  emailRule(),
  body('password')
    .isString().withMessage('Password must be a string').bail()
    .notEmpty().withMessage('Password is required').bail()
    .custom(withinByteLimit)
    .withMessage(`Password must be at most ${MAX_PASSWORD_BYTES} bytes`),
];

module.exports = { registerRules, loginRules, MAX_PASSWORD_BYTES };