export const STATUSES = ['Open', 'In Progress', 'Resolved'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const CATEGORIES = ['Bug', 'Feature Request', 'Improvement'];

// `badge` = Tailwind classes for pills, `color` = hex for charts. One source, so they always match.
export const STATUS_STYLES = {
  Open: { badge: 'bg-blue-50 text-blue-700 ring-blue-600/20', color: '#3b82f6' },
  'In Progress': { badge: 'bg-amber-50 text-amber-700 ring-amber-600/20', color: '#f59e0b' },
  Resolved: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', color: '#10b981' },
};

export const PRIORITY_STYLES = {
  Low: { badge: 'bg-slate-100 text-slate-700 ring-slate-500/20', color: '#94a3b8' },
  Medium: { badge: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20', color: '#6366f1' },
  High: { badge: 'bg-orange-50 text-orange-700 ring-orange-600/20', color: '#f97316' },
  Critical: { badge: 'bg-red-50 text-red-700 ring-red-600/20', color: '#ef4444' },
};

export const FALLBACK_BADGE = 'bg-slate-100 text-slate-700 ring-slate-500/20';

export const SORT_FIELD_OPTIONS = [
  { value: 'createdAt', label: 'Created date' },
  { value: 'updatedAt', label: 'Updated date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' },
];

export const SORT_FIELDS = SORT_FIELD_OPTIONS.map((option) => option.value);

export const SORT_ORDER_OPTIONS = [
  { value: 'desc', label: 'Descending' },
  { value: 'asc', label: 'Ascending' },
];

export const SORT_ORDERS = SORT_ORDER_OPTIONS.map((option) => option.value);

export const DEFAULT_SORT_BY = 'createdAt';
export const DEFAULT_ORDER = 'desc';
export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 50];
export const MAX_SEARCH_LENGTH = 100;

export const DEFAULT_PRIORITY = 'Medium';
export const DEFAULT_STATUS = 'Open';
export const TITLE_MIN_LENGTH = 3;
export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MIN_LENGTH = 1;
export const DESCRIPTION_MAX_LENGTH = 5000;

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;
export const isValidObjectId = (value) => typeof value === 'string' && OBJECT_ID_PATTERN.test(value);