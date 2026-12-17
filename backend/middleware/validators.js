const { body, param, query } = require('express-validator');
const { DATE_RE, TIME_RE } = require('../utils/deadline');

const passwordRules = (field) =>
  body(field)
    .isString().withMessage('Password is required.')
    .isLength({ min: 8, max: 72 }).withMessage('Password must be 8-72 characters.')
    .matches(/[a-z]/).withMessage('Password needs a lowercase letter.')
    .matches(/[A-Z]/).withMessage('Password needs an uppercase letter.')
    .matches(/\d/).withMessage('Password needs a number.');

const fullName = body('fullName').isString().trim().isLength({ min: 2, max: 80 })
  .withMessage('Full name must be 2-80 characters.');

const email = body('email').isString().trim().isEmail().withMessage('Enter a valid email address.')
  .isLength({ max: 254 }).normalizeEmail({ gmail_remove_dots: false, gmail_remove_subaddress: false });

const registerRules = [
  fullName,
  email,
  passwordRules('password'),
  body('confirmPassword').custom((v, { req }) => v === req.body.password)
    .withMessage('Passwords do not match.'),
];

const loginRules = [
  email,
  body('password').isString().notEmpty().withMessage('Password is required.'),
];

const profileRules = [
  fullName,
  body('bio').optional({ values: 'falsy' }).isString().trim().isLength({ max: 200 })
    .withMessage('Bio can be at most 200 characters.'),
  body('themePreference').optional().isIn(['light', 'dark']).withMessage('Theme must be light or dark.'),
];

const changePasswordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required.'),
  passwordRules('newPassword'),
  body('confirmPassword').custom((v, { req }) => v === req.body.newPassword)
    .withMessage('Passwords do not match.'),
  body('newPassword').custom((v, { req }) => v !== req.body.currentPassword)
    .withMessage('New password must differ from the current password.'),
];

const taskBody = (isCreate) => [
  isCreate
    ? body('title').isString().trim().isLength({ min: 1, max: 120 }).withMessage('Title is required (max 120 chars).')
    : body('title').optional().isString().trim().isLength({ min: 1, max: 120 }).withMessage('Title must be 1-120 chars.'),
  body('description').optional({ values: 'null' }).isString().trim().isLength({ max: 1000 })
    .withMessage('Description can be at most 1000 characters.'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium or high.'),
  isCreate
    ? body('dueDate').matches(DATE_RE).withMessage('Due date is required (YYYY-MM-DD).')
    : body('dueDate').optional().matches(DATE_RE).withMessage('Due date must be YYYY-MM-DD.'),
  body('dueTime').optional({ values: 'null' }).custom((v) => v === '' || TIME_RE.test(v))
    .withMessage('Due time must be HH:mm.'),
];

const taskListQuery = [
  query('status').optional().isIn(['pending', 'completed']),
  query('priority').optional().isIn(['low', 'medium', 'high']),
  query('bucket').optional().isIn(['overdue', 'today', 'upcoming']),
  query('sort').optional().isIn(['newest', 'oldest', 'deadline', 'priority']),
  query('today').optional().matches(DATE_RE),
  query('time').optional().matches(TIME_RE),
  query('dueFrom').optional().matches(DATE_RE),
  query('dueTo').optional().matches(DATE_RE),
  query('search').optional().isString().isLength({ max: 120 }),
];

const statsQuery = [
  query('today').optional().matches(DATE_RE),
  query('time').optional().matches(TIME_RE),
  query('tzOffset').optional().isInt({ min: -840, max: 840 }),
];

const taskIdParam = [param('id').isMongoId().withMessage('Invalid task id.')];

module.exports = {
  registerRules, loginRules, profileRules, changePasswordRules,
  createTaskRules: taskBody(true), updateTaskRules: [...taskIdParam, ...taskBody(false)],
  taskIdParam, taskListQuery, statsQuery,
};
