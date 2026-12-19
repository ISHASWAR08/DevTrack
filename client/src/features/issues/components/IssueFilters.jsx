import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import Button from '../../../components/ui/Button';
import {
  CATEGORIES,
  MAX_SEARCH_LENGTH,
  PRIORITIES,
  SORT_FIELD_OPTIONS,
  SORT_ORDER_OPTIONS,
  STATUSES,
} from '../constants';

const SEARCH_DEBOUNCE_MS = 300;

const selectClassName =
  'block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100';

function FilterSelect({ id, label, value, onChange, children }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-slate-500">
        {label}
      </label>
      <select id={id} value={value} onChange={onChange} className={selectClassName}>
        {children}
      </select>
    </div>
  );
}

export default function IssueFilters({
  filters,
  onChange,
  onClear,
  hasActiveFilters,
  showAssigneeFilter = false,
  users = [],
  usersLoadError = false,
}) {
  const [searchInput, setSearchInput] = useState(filters.search);
  const [prevUrlSearch, setPrevUrlSearch] = useState(filters.search);
  const [committedSearch, setCommittedSearch] = useState(filters.search);

  // Sync local input when the URL changes externally (Back/Forward, Clear filters, tab switch),
  // without clobbering characters typed after our own debounced commit.
  if (prevUrlSearch !== filters.search) {
    setPrevUrlSearch(filters.search);
    if (filters.search !== committedSearch) {
      setSearchInput(filters.search);
      setCommittedSearch(filters.search);
    }
  }

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === filters.search) return undefined;

    const timer = setTimeout(() => {
      setCommittedSearch(trimmed);
      onChange({ search: trimmed });
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput, filters.search, onChange]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchInput.trim();
    setCommittedSearch(trimmed);
    onChange({ search: trimmed });
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setCommittedSearch('');
    onChange({ search: '' });
  };

  const handleSelectChange = (key) => (event) => {
    onChange({ [key]: event.target.value });
  };

  const handleClearAll = () => {
    setSearchInput('');
    setCommittedSearch('');
    onClear();
  };

  // Preserve a valid URL assignee ID even if assignable users failed to load or exceeded limit.
  const selectedUserKnown =
    !filters.assignee ||
    filters.assignee === 'unassigned' ||
    users.some((user) => user.id === filters.assignee);

  return (
    <div className="space-y-4 border-b border-slate-100 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form onSubmit={handleSearchSubmit} role="search" className="relative flex-1">
          <label htmlFor="issue-search" className="sr-only">
            Search issues by title or description
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="issue-search"
            type="search"
            maxLength={MAX_SEARCH_LENGTH}
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by title or description..."
            className="block w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        {hasActiveFilters && (
          <Button variant="secondary" onClick={handleClearAll} className="shrink-0 py-2">
            <X className="h-4 w-4" />
            Clear filters
          </Button>
        )}
      </div>

      <div
        className={`grid gap-3 sm:grid-cols-2 lg:grid-cols-3 ${
          showAssigneeFilter ? 'xl:grid-cols-6' : 'xl:grid-cols-5'
        }`}
      >
        <FilterSelect
          id="filter-status"
          label="Status"
          value={filters.status}
          onChange={handleSelectChange('status')}
        >
          <option value="">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          id="filter-priority"
          label="Priority"
          value={filters.priority}
          onChange={handleSelectChange('priority')}
        >
          <option value="">All priorities</option>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          id="filter-category"
          label="Category"
          value={filters.category}
          onChange={handleSelectChange('category')}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </FilterSelect>

        {showAssigneeFilter && (
          <FilterSelect
            id="filter-assignee"
            label="Assignee"
            value={filters.assignee}
            onChange={handleSelectChange('assignee')}
          >
            <option value="">All assignees</option>
            <option value="unassigned">Unassigned</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
            {!selectedUserKnown && (
              <option value={filters.assignee}>Selected user</option>
            )}
          </FilterSelect>
        )}

        <FilterSelect
          id="sort-by"
          label="Sort by"
          value={filters.sortBy}
          onChange={handleSelectChange('sortBy')}
        >
          {SORT_FIELD_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          id="sort-order"
          label="Order"
          value={filters.order}
          onChange={handleSelectChange('order')}
        >
          {SORT_ORDER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </FilterSelect>
      </div>

      {showAssigneeFilter && usersLoadError && (
        <p className="text-xs text-amber-700">
          Could not load the team list for the assignee filter. Issues are still shown below.
        </p>
      )}
    </div>
  );
}

