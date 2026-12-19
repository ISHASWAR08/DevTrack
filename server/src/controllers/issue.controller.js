const { matchedData } = require('express-validator');
const Issue = require('../models/issue.model');
const { PAGINATION } = require('../constants/issue.constants');

const POPULATE = [
  { path: 'reporter', select: 'name email' },
  { path: 'assignee', select: 'name email' },
];

const toUserSummary = (user) =>
  user ? { id: user.id, name: user.name, email: user.email } : null;

const toIssueResponse = (issue) => ({
  id: issue.id,
  title: issue.title,
  description: issue.description,
  category: issue.category,
  priority: issue.priority,
  status: issue.status,
  reporter: toUserSummary(issue.reporter),
  assignee: toUserSummary(issue.assignee),
  createdAt: issue.createdAt,
  updatedAt: issue.updatedAt,
});

const notFound = (res) =>
  res.status(404).json({ success: false, message: 'Issue not found' });
const forbidden = (res, message) =>
  res.status(403).json({ success: false, message });

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const createIssue = async (req, res, next) => {
  try {
    const { title, description, category, priority, assignee } = matchedData(req, {
      locations: ['body'],
    });

    const issue = await Issue.create({
      title,
      description,
      category,
      priority,
      assignee: assignee ?? null,
      reporter: req.user._id,
    });
    await issue.populate(POPULATE);

    return res.status(201).json({ success: true, issue: toIssueResponse(issue) });
  } catch (error) {
    return next(error);
  }
};

const listIssues = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = PAGINATION.defaultLimit,
      search,
      status,
      category,
      priority,
      assignee,
      reporter,
      sortBy = 'createdAt',
      order = 'desc',
    } = matchedData(req, { locations: ['query'] });

    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (reporter) filter.reporter = reporter;
    if (assignee) filter.assignee = assignee === 'unassigned' ? null : assignee;
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: pattern }, { description: pattern }];
    }

    const sortField = sortBy === 'priority' ? 'priorityRank' : sortBy;
    const sort = { [sortField]: order === 'asc' ? 1 : -1, _id: -1 };

    const [issues, total] = await Promise.all([
      Issue.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).populate(POPULATE),
      Issue.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      issues: issues.map(toIssueResponse),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return next(error);
  }
};

const getIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id).populate(POPULATE);
    if (!issue) return notFound(res);

    return res.status(200).json({ success: true, issue: toIssueResponse(issue) });
  } catch (error) {
    return next(error);
  }
};

const updateIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return notFound(res);

    const updates = matchedData(req, { locations: ['body'] });
    const fields = Object.keys(updates);
    if (fields.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update' });
    }

    const isReporter = issue.reporter.toString() === req.user.id;
    const isAssignee = issue.assignee?.toString() === req.user.id;

    if (!isReporter) {
      if (!isAssignee) {
        return forbidden(res, 'Only the reporter or the assignee can update this issue');
      }
      if (fields.some((field) => field !== 'status')) {
        return forbidden(res, 'Assignees can only update the status');
      }
    }

    Object.assign(issue, updates);
    await issue.save();
    await issue.populate(POPULATE);

    return res.status(200).json({ success: true, issue: toIssueResponse(issue) });
  } catch (error) {
    return next(error);
  }
};

const deleteIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return notFound(res);

    if (issue.reporter.toString() !== req.user.id) {
      return forbidden(res, 'Only the reporter can delete this issue');
    }

    await issue.deleteOne();
    return res.status(200).json({ success: true, message: 'Issue deleted' });
  } catch (error) {
    return next(error);
  }
};

module.exports = { createIssue, listIssues, getIssue, updateIssue, deleteIssue };