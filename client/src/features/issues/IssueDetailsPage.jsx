import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Info, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Card, { CardHeader } from '../../components/ui/Card';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import ErrorState from '../../components/ui/ErrorState';
import Skeleton from '../../components/ui/Skeleton';
import Spinner from '../../components/ui/Spinner';
import { getErrorMessage } from '../../lib/errors';
import { formatDate } from '../../lib/format';
import { useAsyncData } from '../../lib/useAsyncData';
import { useAuth } from '../auth/useAuth';
import PriorityBadge from './components/PriorityBadge';
import StatusBadge from './components/StatusBadge';
import { PRIORITIES, STATUSES, isValidObjectId } from './constants';
import { deleteIssue, getAssignableUsers, getIssue, updateIssue } from './issuesApi';

const selectClass =
  'block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500';

const backToIssuesButton = (
  <Button as={Link} to="/issues" variant="secondary">
    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
    Back to All Issues
  </Button>
);

function PersonRow({ person, emptyLabel }) {
  if (!person) return <span className="text-sm text-slate-400">{emptyLabel}</span>;
  return (
    <div className="flex items-center gap-2.5">
      <Avatar name={person.name} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-900">{person.name}</p>
        <p className="truncate text-xs text-slate-500">{person.email}</p>
      </div>
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading issue details" aria-busy="true">
      <Skeleton className="h-8 w-40" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="mt-4 h-5 w-48" />
          <Skeleton className="mt-6 h-32 w-full" />
        </Card>
        <Card className="space-y-4 p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-12 w-full" />
        </Card>
      </div>
    </div>
  );
}

export default function IssueDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const hasValidId = isValidObjectId(id);

  const issueQuery = useAsyncData(
    (signal) => (hasValidId ? getIssue(id, { signal }) : Promise.resolve(null)),
    [hasValidId ? id : null],
  );

  // Instant post-PATCH view tied to the underlying query snapshot so reloads/navigation clear it.
  const [override, setOverride] = useState({ sourceData: null, issue: null });
  const issue =
    override.sourceData && override.sourceData === issueQuery.data
      ? override.issue
      : issueQuery.data;

  const isReporter = Boolean(issue && issue.reporter?.id === user.id);
  const isAssignee = Boolean(issue && issue.assignee?.id === user.id);
  const canEditDetails = isReporter;
  const canUpdateStatus = isReporter || isAssignee;
  const isReadOnly = Boolean(issue) && !canEditDetails && !canUpdateStatus;

  // Only reporters can change assignee, so skip loading users for everyone else.
  const usersQuery = useAsyncData(
    (signal) => (isReporter ? getAssignableUsers({ signal }) : Promise.resolve([])),
    [isReporter ? issue?.id : null],
  );
  const users = usersQuery.data ?? [];

  const savingRef = useRef(false);
  const [savingField, setSavingField] = useState(null);
  const deletingRef = useRef(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleQuickUpdate = async (field, value, successMessage) => {
    if (!issue || savingRef.current) return;
    savingRef.current = true;
    setSavingField(field);

    try {
      const updated = await updateIssue(issue.id, { [field]: value });
      setOverride({ sourceData: issueQuery.data, issue: updated });
      toast.success(successMessage);
    } catch (error) {
      toast.error(getErrorMessage(error, `Could not update ${field}.`));
      const status = error?.response?.status;
      if (status === 403 || status === 404) {
        issueQuery.reload();
      }
    } finally {
      savingRef.current = false;
      setSavingField(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!issue || deletingRef.current) return;
    deletingRef.current = true;
    setIsDeleting(true);

    try {
      await deleteIssue(issue.id);
      toast.success('Issue deleted');
      navigate('/issues', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete the issue.'));
      setShowDeleteDialog(false);
      deletingRef.current = false;
      setIsDeleting(false);
      const status = error?.response?.status;
      if (status === 403 || status === 404) {
        issueQuery.reload();
      }
    }
  };

  if (!hasValidId) {
    return (
      <Card>
        <ErrorState
          title="Invalid issue ID"
          message="The issue link appears to be malformed. Return to All Issues to choose an existing issue."
        />
        <div className="flex justify-center pb-8">{backToIssuesButton}</div>
      </Card>
    );
  }

  if (issueQuery.error) {
    const status = issueQuery.error?.response?.status;
    if (status === 404) {
      return (
        <Card>
          <ErrorState
            title="Issue not found"
            message="This issue may have been deleted or does not exist."
          />
          <div className="flex justify-center pb-8">{backToIssuesButton}</div>
        </Card>
      );
    }
    if (status === 403) {
      return (
        <Card>
          <ErrorState
            title="Access denied"
            message={getErrorMessage(issueQuery.error, 'You do not have permission to view this issue.')}
          />
          <div className="flex justify-center pb-8">{backToIssuesButton}</div>
        </Card>
      );
    }
    return (
      <Card>
        <ErrorState
          title="Could not load issue"
          message={getErrorMessage(issueQuery.error, 'Unable to load issue details.')}
          onRetry={issueQuery.reload}
        />
      </Card>
    );
  }

  if (issueQuery.isLoading || !issue) {
    return <DetailsSkeleton />;
  }

  const currentAssigneeMissing =
    Boolean(issue.assignee?.id) && !users.some((candidate) => candidate.id === issue.assignee.id);
  const isBusy = Boolean(savingField) || isDeleting;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/issues"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to All Issues
        </Link>

        {canEditDetails && (
          <div className="flex items-center gap-2">
            <Button
              as={Link}
              to={`/issues/${issue.id}/edit`}
              variant="secondary"
              className="py-2"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit
            </Button>
            <Button
              variant="danger"
              onClick={() => setShowDeleteDialog(true)}
              disabled={isBusy}
              className="py-2"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete
            </Button>
          </div>
        )}
      </div>

      {isReadOnly && (
        <div
          role="note"
          className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600"
        >
          <Info className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          Read-only view. Only the reporter or assigned developer can update this issue.
        </div>
      )}

      {!isReporter && isAssignee && (
        <div
          role="note"
          className="flex items-center gap-2.5 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-800"
        >
          <Info className="h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />
          You are assigned to this issue. You can update its status; only the reporter can edit
          other details or delete it.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {issue.category}
              </span>
              <PriorityBadge priority={issue.priority} />
              <StatusBadge status={issue.status} />
            </div>
            <h2 className="mt-3 break-words text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              {issue.title}
            </h2>
          </div>

          <div className="p-5 sm:p-6">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Description
            </h3>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
              {issue.description}
            </p>
          </div>
        </Card>

        <Card>
          <CardHeader title="Details" />
          <div className="divide-y divide-slate-100">
            <div className="space-y-4 p-5">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="detail-status" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Status
                  </label>
                  {savingField === 'status' && <Spinner className="h-3.5 w-3.5 text-indigo-600" />}
                </div>
                {canUpdateStatus ? (
                  <select
                    id="detail-status"
                    value={issue.status}
                    disabled={isBusy}
                    onChange={(event) => {
                      const nextStatus = event.target.value;
                      if (nextStatus !== issue.status) {
                        handleQuickUpdate('status', nextStatus, 'Status updated');
                      }
                    }}
                    className={selectClass}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                ) : (
                  <StatusBadge status={issue.status} />
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="detail-priority" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Priority
                  </label>
                  {savingField === 'priority' && <Spinner className="h-3.5 w-3.5 text-indigo-600" />}
                </div>
                {canEditDetails ? (
                  <select
                    id="detail-priority"
                    value={issue.priority}
                    disabled={isBusy}
                    onChange={(event) => {
                      const nextPriority = event.target.value;
                      if (nextPriority !== issue.priority) {
                        handleQuickUpdate('priority', nextPriority, 'Priority updated');
                      }
                    }}
                    className={selectClass}
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                ) : (
                  <PriorityBadge priority={issue.priority} />
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="detail-assignee" className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Assignee
                  </label>
                  {savingField === 'assignee' && <Spinner className="h-3.5 w-3.5 text-indigo-600" />}
                </div>
                {canEditDetails ? (
                  <div className="space-y-2">
                    <select
                      id="detail-assignee"
                      value={issue.assignee?.id ?? ''}
                      disabled={isBusy || (usersQuery.isLoading && users.length === 0 && !currentAssigneeMissing)}
                      onChange={(event) => {
                        const nextAssignee = event.target.value || null;
                        if (nextAssignee !== (issue.assignee?.id ?? null)) {
                          handleQuickUpdate(
                            'assignee',
                            nextAssignee,
                            nextAssignee ? 'Assignee updated' : 'Issue unassigned',
                          );
                        }
                      }}
                      className={selectClass}
                    >
                      <option value="">Unassigned</option>
                      {currentAssigneeMissing && (
                        <option value={issue.assignee.id}>{issue.assignee.name}</option>
                      )}
                      {users.map((candidate) => (
                        <option key={candidate.id} value={candidate.id}>
                          {candidate.name}
                        </option>
                      ))}
                    </select>

                    <div className="flex flex-wrap gap-3 text-xs">
                      {issue.assignee?.id !== user.id && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQuickUpdate('assignee', user.id, 'Assigned to you')}
                          className="font-medium text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
                        >
                          Assign to me
                        </button>
                      )}
                      {issue.assignee && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQuickUpdate('assignee', null, 'Issue unassigned')}
                          className="font-medium text-slate-500 hover:text-slate-700 disabled:opacity-50"
                        >
                          Unassign
                        </button>
                      )}
                    </div>

                    {usersQuery.error && (
                      <p className="text-xs text-amber-700">
                        Could not load the team list. Try refreshing the page.
                      </p>
                    )}
                  </div>
                ) : (
                  <PersonRow person={issue.assignee} emptyLabel="Unassigned" />
                )}
              </div>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Reporter
                </p>
                <PersonRow person={issue.reporter} emptyLabel="Unknown" />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1 text-sm">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Created
                  </p>
                  <p className="mt-1 text-slate-700">{formatDate(issue.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Updated
                  </p>
                  <p className="mt-1 text-slate-700">{formatDate(issue.updatedAt)}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete issue?"
        description={`"${issue.title}" will be permanently removed. This action cannot be undone.`}
        confirmLabel="Delete issue"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}

