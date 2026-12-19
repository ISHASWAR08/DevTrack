const { body, param, query } = require('express-validator');
const User = require('../models/user.model');
const {
  CATEGORIES, PRIORITIES, STATUSES, SORT_FIELDS, PAGINATION,
} = require('../constants/issue.constants');

const OBJECT_ID = /^[a-f\d]{24}$/i;
const oneOf = (list) => `must be one of: ${list.join(', ')}`;

const withTitle = (chain) =>
  chain.isString().withMessage('Title must be a string').bail()
    .trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3-120 characters');

const withDescription = (chain) =>
  chain.isString().withMessage('Description must be a string').bail()
    .trim().isLength({ min: 1, max: 5000 }).withMessage('Description must be 1-5000 characters');

const withEnum = (chain, label, list) =>
  chain.isString().withMessage(`${label} must be a string`).bail()
    .isIn(list).withMessage(`${label} ${oneOf(list)}`);

const assigneeRule = () =>
  body('assignee')
    .optional()
    .custom((value) => value === null || (typeof value === 'string' && OBJECT_ID.test(value)))
    .withMessage('Assignee must be a user id or null')
    .bail()
    .custom(async (value) => {
      if (value === null) return true;
      if (!(await User.exists({ _id: value }))) throw new Error('Assignee does not exist');
      return true;
    });

const createIssueRules = [
  withTitle(body('title')),
  withDescription(body('description')),
  withEnum(body('category'), 'Category', CATEGORIES),
  withEnum(body('priority').optional(), 'Priority', PRIORITIES),
  assigneeRule(),
];

const updateIssueRules = [
  withTitle(body('title').optional()),
  withDescription(body('description').optional()),
  withEnum(body('category').optional(), 'Category', CATEGORIES),
  withEnum(body('priority').optional(), 'Priority', PRIORITIES),
  withEnum(body('status').optional(), 'Status', STATUSES),
  assigneeRule(),
];

const issueIdRule = [param('id').isMongoId().withMessage('Invalid issue id')];

const listIssuesRules = [
  query('page').optional().isString().bail()
    .isInt({ min: 1 }).withMessage('page must be a positive integer').toInt(),
  query('limit').optional().isString().bail()
    .isInt({ min: 1, max: PAGINATION.maxLimit })
    .withMessage(`limit must be between 1 and ${PAGINATION.maxLimit}`).toInt(),
  query('search').optional().isString().withMessage('search must be a string').bail()
    .trim().isLength({ max: 100 }).withMessage('search must be at most 100 characters'),
  withEnum(query('status').optional(), 'status', STATUSES),
  withEnum(query('category').optional(), 'category', CATEGORIES),
  withEnum(query('priority').optional(), 'priority', PRIORITIES),
  query('assignee').optional().isString().bail()
    .if((value) => value !== 'unassigned')
    .isMongoId().withMessage('assignee must be a user id or "unassigned"'),
  query('reporter').optional().isString().bail()
    .isMongoId().withMessage('reporter must be a user id'),
  withEnum(query('sortBy').optional(), 'sortBy', SORT_FIELDS),
  withEnum(query('order').optional(), 'order', ['asc', 'desc']),
];

module.exports = { createIssueRules, updateIssueRules, issueIdRule, listIssuesRules };