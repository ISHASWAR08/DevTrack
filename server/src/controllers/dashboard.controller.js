const Issue = require('../models/issue.model');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../constants/issue.constants');

const countBy = (field) => [{ $group: { _id: `$${field}`, count: { $sum: 1 } } }];
const toCount = (rows) => rows[0]?.count ?? 0;
const toCountMap = (rows, keys) =>
  Object.fromEntries(
    keys.map((key) => [key, rows.find((row) => row._id === key)?.count ?? 0])
  );

const getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [result] = await Issue.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStatus: countBy('status'),
          byPriority: countBy('priority'),
          byCategory: countBy('category'),
          unassigned: [{ $match: { assignee: null } }, { $count: 'count' }],
          assignedToMe: [{ $match: { assignee: userId } }, { $count: 'count' }],
          reportedByMe: [{ $match: { reporter: userId } }, { $count: 'count' }],
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        total: toCount(result.total),
        unassigned: toCount(result.unassigned),
        assignedToMe: toCount(result.assignedToMe),
        reportedByMe: toCount(result.reportedByMe),
        byStatus: toCountMap(result.byStatus, STATUSES),
        byPriority: toCountMap(result.byPriority, PRIORITIES),
        byCategory: toCountMap(result.byCategory, CATEGORIES),
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getStats };