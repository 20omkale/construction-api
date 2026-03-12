const { body, param, query } = require('express-validator');

// Auth validators
const registerValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('name is required')
    .isLength({ min: 2, max: 100 }).withMessage('name must be between 2 and 100 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('email is required')
    .isEmail().withMessage('Must be a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('password is required')
    .isLength({ min: 6 }).withMessage('password must be at least 6 characters')
    .matches(/\d/).withMessage('password must contain at least one number'),

  body('phone')
    .optional()
    .matches(/^[+]?[\d\s\-().]{7,20}$/).withMessage('Invalid phone number format'),

  body('role')
    .optional()
    .isIn(['admin', 'manager', 'worker']).withMessage('role must be admin, manager, or worker'),
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty().withMessage('email is required')
    .isEmail().withMessage('Must be a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('password is required'),
];

// Project validators
const createProjectValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('name is required')
    .isLength({ min: 2, max: 150 }).withMessage('name must be between 2 and 150 characters'),

  body('description')
    .optional()
    .isString().withMessage('description must be a string'),

  body('start_date')
    .notEmpty().withMessage('start_date is required')
    .isDate().withMessage('start_date must be a valid date (YYYY-MM-DD)'),

  body('end_date')
    .notEmpty().withMessage('end_date is required')
    .isDate().withMessage('end_date must be a valid date (YYYY-MM-DD)')
    .custom((end_date, { req }) => {
      if (end_date <= req.body.start_date) {
        throw new Error('end_date must be after start_date');
      }
      return true;
    }),

  body('status')
    .optional()
    .isIn(['planned', 'active', 'completed']).withMessage('status must be planned, active, or completed'),

  body('budget')
    .optional()
    .isFloat({ min: 0 }).withMessage('budget must be a non-negative number'),

  body('location')
    .optional()
    .isString().isLength({ max: 255 }).withMessage('location must be under 255 characters'),
];

const updateProjectValidator = [
  param('id').isInt({ min: 1 }).withMessage('Project id must be a positive integer'),

  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 150 }).withMessage('name must be between 2 and 150 characters'),

  body('start_date')
    .optional()
    .isDate().withMessage('start_date must be a valid date (YYYY-MM-DD)'),

  body('end_date')
    .optional()
    .isDate().withMessage('end_date must be a valid date (YYYY-MM-DD)'),

  body('status')
    .optional()
    .isIn(['planned', 'active', 'completed']).withMessage('status must be planned, active, or completed'),

  body('budget')
    .optional()
    .isFloat({ min: 0 }).withMessage('budget must be a non-negative number'),
];

// DPR validators
const createDPRValidator = [
  param('id').isInt({ min: 1 }).withMessage('Project id must be a positive integer'),

  body('date')
    .notEmpty().withMessage('date is required')
    .isDate().withMessage('date must be a valid date (YYYY-MM-DD)'),

  body('work_description')
    .trim()
    .notEmpty().withMessage('work_description is required')
    .isLength({ min: 10, max: 5000 }).withMessage('work_description must be between 10 and 5000 characters'),

  body('weather')
    .optional()
    .isString().isLength({ max: 100 }).withMessage('weather must be under 100 characters'),

  body('worker_count')
    .notEmpty().withMessage('worker_count is required')
    .isInt({ min: 0 }).withMessage('worker_count must be a non-negative integer'),
];

module.exports = {
  registerValidator,
  loginValidator,
  createProjectValidator,
  updateProjectValidator,
  createDPRValidator,
};
