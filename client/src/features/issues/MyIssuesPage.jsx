import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CirclePlus, FileText, UserCheck } from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { useAsyncData } from '../../lib/useAsyncData';
import { useAuth } from '../auth/useAuth';
import IssueFilters from './components/IssueFilters';
import IssueListPanel from './components/IssueListPanel';
import { listIssues } from './issuesApi';
import { useIssueQueryParams } from './useIssueQueryParams';

const TABS = [
  { id: 'assigned', label: 'Assigned to Me', icon: UserCheck },
  { id: 'reported', label: 'Reported by Me', icon: FileText },
];

const createIssueButton = (
  <Button as={Link} to="/issues/new">
    <CirclePlus className="h-4 w-4" />
    Create issue
  </Button>
);

export default function MyIssuesPage() {
  const { user } = useAuth();
  // Disallow URL assignee/reporter params so My Issues is always locked to the signed-in user.
  const { filters, apiParams, hasActiveFilters, updateParams, clearFilters, searchParams } =
    useIssueQueryParams({ allowAssignee: false });

  const activeTab = searchParams.get('tab') === 'reported' ? 'reported' : 'assigned';

  // Enforce authenticated user scope last so nothing in URL params can override it.
  const scopedParams = useMemo(
    () => ({
      ...apiParams,
      assignee: activeTab === 'assigned' ? user.id : undefined,
      reporter: activeTab === 'reported' ? user.id : undefined,
    }),
    [apiParams, activeTab, user.id],
  );

  const issuesQuery = useAsyncData(
    (signal) => listIssues(scopedParams, { signal }),
    [scopedParams],
  );

  const handleTabChange = (nextTab) => {
    if (nextTab === activeTab) return;
    updateParams({ tab: nextTab === 'assigned' ? '' : nextTab, page: 1 }, { resetPage: false });
  };

  const handlePageChange = useCallback(
    (page, options = {}) => {
      updateParams({ page }, { resetPage: false, replace: options.replace ?? false });
    },
    [updateParams],
  );

  const handleLimitChange = useCallback(
    (limit) => {
      updateParams({ limit, page: 1 }, { resetPage: false });
    },
    [updateParams],
  );

  const handleClearFilters = useCallback(() => {
    clearFilters(['tab']);
  }, [clearFilters]);

  const total = issuesQuery.data?.pagination?.total;
  const isAssignedTab = activeTab === 'assigned';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">My Issues</h2>
          <p className="mt-1 text-sm text-slate-500">
            {issuesQuery.isLoading || typeof total !== 'number'
              ? 'Focus on issues assigned to you or reported by you.'
              : `${total} ${total === 1 ? 'issue' : 'issues'} ${
                  isAssignedTab ? 'assigned to you' : 'reported by you'
                }${hasActiveFilters ? ' matching your filters' : ''}.`}
          </p>
        </div>
        {createIssueButton}
      </div>

      <Card>
        <div
          role="tablist"
          aria-label="My issues views"
          className="flex gap-1 border-b border-slate-200 px-4 pt-3 sm:px-5"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={isActive}
                aria-controls="my-issues-panel"
                onClick={() => handleTabChange(id)}
                className={`inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>

        <div role="tabpanel" id="my-issues-panel" aria-labelledby={`tab-${activeTab}`}>
          <IssueFilters
            filters={filters}
            onChange={updateParams}
            onClear={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
            showAssigneeFilter={false}
          />
          <IssueListPanel
            query={issuesQuery}
            currentPage={filters.page}
            hasActiveFilters={hasActiveFilters}
            onPageChange={handlePageChange}
            onLimitChange={handleLimitChange}
            onClearFilters={handleClearFilters}
            showReporter={isAssignedTab}
            emptyTitle={
              isAssignedTab ? 'No issues assigned to you' : 'You have not reported any issues'
            }
            emptyDescription={
              isAssignedTab
                ? 'Issues assigned to your account will appear here.'
                : 'Report a bug, feature request, or improvement to track it here.'
            }
            emptyAction={isAssignedTab ? undefined : createIssueButton}
          />
        </div>
      </Card>
    </div>
  );
}

