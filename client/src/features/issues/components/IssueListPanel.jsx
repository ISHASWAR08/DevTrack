import { useEffect } from 'react';
import { SearchX } from 'lucide-react';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';
import ErrorState from '../../../components/ui/ErrorState';
import Skeleton from '../../../components/ui/Skeleton';
import { getErrorMessage } from '../../../lib/errors';
import IssueTable from './IssueTable';
import Pagination from './Pagination';

function TableSkeleton({ rows = 6 }) {
  return (
    <div className="space-y-3 p-5" aria-label="Loading issues" aria-busy="true">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  );
}

export default function IssueListPanel({
  query,
  currentPage,
  hasActiveFilters,
  onPageChange,
  onLimitChange,
  onClearFilters,
  showReporter = true,
  emptyTitle,
  emptyDescription,
  emptyAction,
  skeletonRows = 6,
}) {
  const { data, error, isLoading, reload } = query;
  const pagination = data?.pagination;

  // Determine whether the current URL page is out of range for the server's real totals.
  const isOutOfRange =
    !isLoading &&
    pagination &&
    ((pagination.total > 0 && currentPage > pagination.totalPages) ||
      (pagination.total === 0 && currentPage > 1));

  useEffect(() => {
    if (!isOutOfRange || !pagination) return;
    const targetPage = pagination.total > 0 ? pagination.totalPages : 1;
    onPageChange(targetPage, { replace: true });
  }, [isOutOfRange, pagination, onPageChange]);

  if (error) {
    return (
      <ErrorState
        title="Could not load issues"
        message={getErrorMessage(error, 'Issues are currently unavailable.')}
        onRetry={reload}
      />
    );
  }

  if (isLoading || !data || isOutOfRange) {
    return <TableSkeleton rows={skeletonRows} />;
  }

  if (data.issues.length === 0) {
    if (hasActiveFilters) {
      return (
        <EmptyState
          icon={SearchX}
          title="No matching issues"
          description="Try adjusting your search query or clearing one or more filters."
          action={
            <Button variant="secondary" onClick={onClearFilters}>
              Clear filters
            </Button>
          }
        />
      );
    }

    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <>
      <IssueTable issues={data.issues} showReporter={showReporter} />
      <Pagination
        pagination={pagination}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
        disabled={isLoading}
      />
    </>
  );
}

