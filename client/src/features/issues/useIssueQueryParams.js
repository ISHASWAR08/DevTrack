import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CATEGORIES,
  DEFAULT_LIMIT,
  DEFAULT_ORDER,
  DEFAULT_PAGE,
  DEFAULT_SORT_BY,
  MAX_SEARCH_LENGTH,
  PAGE_SIZE_OPTIONS,
  PRIORITIES,
  SORT_FIELDS,
  SORT_ORDERS,
  STATUSES,
} from './constants';

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

function parsePositiveInt(value, fallback) {
  if (!value || !/^\d+$/.test(value)) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : fallback;
}

function parseEnum(value, allowed, fallback = '') {
  return value && allowed.includes(value) ? value : fallback;
}

function parseAssignee(value) {
  if (!value) return '';
  if (value === 'unassigned' || OBJECT_ID_PATTERN.test(value)) return value;
  return '';
}

function parseLimit(value) {
  const parsed = parsePositiveInt(value, DEFAULT_LIMIT);
  return PAGE_SIZE_OPTIONS.includes(parsed) ? parsed : DEFAULT_LIMIT;
}

function parseSearch(value) {
  if (!value) return '';
  return value.trim().slice(0, MAX_SEARCH_LENGTH);
}

/**
 * Manages issue list query state via the URL search params.
 * - Sanitizes manually edited URLs so invalid values never reach the API.
 * - Omits empty strings when producing `apiParams` (backend `.optional()` rejects `""`).
 * - When `allowAssignee` is false (My Issues), URL `assignee`/`reporter` params are ignored
 *   so callers can strictly enforce the authenticated user's scope.
 */
export function useIssueQueryParams({ allowAssignee = true } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(
    () => ({
      search: parseSearch(searchParams.get('search')),
      status: parseEnum(searchParams.get('status'), STATUSES),
      priority: parseEnum(searchParams.get('priority'), PRIORITIES),
      category: parseEnum(searchParams.get('category'), CATEGORIES),
      assignee: allowAssignee ? parseAssignee(searchParams.get('assignee')) : '',
      sortBy: parseEnum(searchParams.get('sortBy'), SORT_FIELDS, DEFAULT_SORT_BY),
      order: parseEnum(searchParams.get('order'), SORT_ORDERS, DEFAULT_ORDER),
      page: parsePositiveInt(searchParams.get('page'), DEFAULT_PAGE),
      limit: parseLimit(searchParams.get('limit')),
    }),
    [searchParams, allowAssignee],
  );

  // Clean payload for GET /api/issues — undefined keys are dropped by Axios.
  const apiParams = useMemo(
    () => ({
      page: filters.page,
      limit: filters.limit,
      search: filters.search || undefined,
      status: filters.status || undefined,
      priority: filters.priority || undefined,
      category: filters.category || undefined,
      assignee: allowAssignee && filters.assignee ? filters.assignee : undefined,
      sortBy: filters.sortBy,
      order: filters.order,
    }),
    [filters, allowAssignee],
  );

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.status ||
      filters.priority ||
      filters.category ||
      (allowAssignee && filters.assignee),
  );

  const updateParams = useCallback(
    (patch, { resetPage = true, replace = false } = {}) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);

          if (!allowAssignee) {
            next.delete('assignee');
            next.delete('reporter');
          }

          for (const [key, rawValue] of Object.entries(patch)) {
            if (!allowAssignee && (key === 'assignee' || key === 'reporter')) continue;

            const value = rawValue === null || rawValue === undefined ? '' : String(rawValue).trim();

            if (
              !value ||
              (key === 'page' && value === String(DEFAULT_PAGE)) ||
              (key === 'limit' && value === String(DEFAULT_LIMIT)) ||
              (key === 'sortBy' && value === DEFAULT_SORT_BY) ||
              (key === 'order' && value === DEFAULT_ORDER)
            ) {
              next.delete(key);
            } else {
              next.set(key, key === 'search' ? value.slice(0, MAX_SEARCH_LENGTH) : value);
            }
          }

          if (resetPage && !Object.prototype.hasOwnProperty.call(patch, 'page')) {
            next.delete('page');
          }

          return next;
        },
        { replace },
      );
    },
    [setSearchParams, allowAssignee],
  );

  const clearFilters = useCallback(
    (preservedKeys = ['tab']) => {
      setSearchParams((current) => {
        const next = new URLSearchParams();
        for (const key of preservedKeys) {
          const value = current.get(key);
          if (value) next.set(key, value);
        }
        const limit = parseLimit(current.get('limit'));
        if (limit !== DEFAULT_LIMIT) next.set('limit', String(limit));
        return next;
      });
    },
    [setSearchParams],
  );

  return {
    filters,
    apiParams,
    hasActiveFilters,
    updateParams,
    clearFilters,
    searchParams,
  };
}

