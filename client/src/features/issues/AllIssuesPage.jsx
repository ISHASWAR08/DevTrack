import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CirclePlus } from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { useAsyncData } from '../../lib/useAsyncData';
import IssueFilters from './components/IssueFilters';
import IssueListPanel from './components/IssueListPanel';
import { getAssignableUsers, listIssues } from './issuesApi';
import { useIssueQueryParams } from './useIssueQueryParams';

const createIssueButton = (
  <Button as={Link} to="/issues/new">
    <CirclePlus className="h-4 w-4" />
    Create issue
  </Button>
);

export default function AllIssuesPage() {
  const { filters, apiParams, hasActiveFilters, updateParams, clearFilters } = useIssueQueryParams({
    allowAssignee: true,
  });

  const issuesQuery = useAsyncData((signal) => listIssues(apiParams, { signal }), [apiParams]);
  // Separate request so a failure loading users never blocks browsing issues.
  const usersQuery = useAsyncData((signal) => getAssignableUsers({ signal }), []);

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
    clearFilters([]);
  }, [clearFilters]);

  const total = issuesQuery.data?.pagination?.total;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">All Issues</h2>
          <p className="mt-1 text-sm text-slate-500">
            {issuesQuery.isLoading || typeof total !== 'number'
              ? 'Browse, search, filter, and sort every issue across the team.'
              : `${total} ${total === 1 ? 'issue' : 'issues'} ${
                  hasActiveFilters ? 'matching your filters' : 'across the workspace'
                }.`}
          </p>
        </div>
        {createIssueButton}
      </div>

      <Card>
        <IssueFilters
          filters={filters}
          onChange={updateParams}
          onClear={handleClearFilters}
          hasActiveFilters={hasActiveFilters}
          showAssigneeFilter
          users={usersQuery.data ?? []}
          usersLoadError={Boolean(usersQuery.error)}
        />
        <IssueListPanel
          query={issuesQuery}
          currentPage={filters.page}
          hasActiveFilters={hasActiveFilters}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
          onClearFilters={handleClearFilters}
          showReporter
          emptyTitle="No issues reported yet"
          emptyDescription="Create the first issue to start tracking work with your team."
          emptyAction={createIssueButton}
        />
      </Card>
    </div>
  );
}

