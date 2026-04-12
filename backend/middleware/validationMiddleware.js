/**
 * Request Validation Middleware using express-validator
 */

const { validationResult, body } = require('express-validator');

/**
 * Run validation and return errors if any
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    return res.json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// ─── Validation Rules ─────────────────────────────────────────────────────────

const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/\d/).withMessage('Password must contain at least one number'),
  validate,
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

const emotionValidation = [
  body('image')
    .notEmpty().withMessage('Image data is required')
    .isString().withMessage('Image must be a base64 string'),
  body('sessionId').optional().isMongoId().withMessage('Invalid session ID'),
  validate,
];

const sessionValidation = [
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('topic').optional().trim(),
  body('difficultyLevel')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Invalid difficulty level'),
  validate,
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  emotionValidation,
  sessionValidation,
};
