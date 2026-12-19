const CATEGORIES = ['Bug', 'Feature Request', 'Improvement'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical']; // array index = sort rank
const STATUSES = ['Open', 'In Progress', 'Resolved'];
const SORT_FIELDS = ['createdAt', 'updatedAt', 'priority', 'title'];
const PAGINATION = { defaultLimit: 10, maxLimit: 50 };

module.exports = { CATEGORIES, PRIORITIES, STATUSES, SORT_FIELDS, PAGINATION };