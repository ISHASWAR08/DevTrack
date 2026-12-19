import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/ui/Button';
import Card, { CardHeader } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Skeleton from '../../components/ui/Skeleton';
import { getErrorMessage, getFieldErrors } from '../../lib/errors';
import { useAsyncData } from '../../lib/useAsyncData';
import { useAuth } from '../auth/useAuth';
import IssueForm from './components/IssueForm';
import { isValidObjectId } from './constants';
import { getAssignableUsers, getIssue, updateIssue } from './issuesApi';

function buildChanges(issue, payload) {
  const changes = {};
  if (payload.title !== issue.title) changes.title = payload.title;
  if (payload.description !== issue.description) changes.description = payload.description;
  if (payload.category !== issue.category) changes.category = payload.category;
  if (payload.priority !== issue.priority) changes.priority = payload.priority;
  if (payload.status !== issue.status) changes.status = payload.status;
  if ((payload.assignee ?? null) !== (issue.assignee?.id ?? null)) {
    changes.assignee = payload.assignee ?? null;
  }
  return changes;
}

export default function EditIssuePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const hasValidId = isValidObjectId(id);

  const issueQuery = useAsyncData(
    (signal) => (hasValidId ? getIssue(id, { signal }) : Promise.resolve(null)),
    [hasValidId ? id : null],
  );
  const issue = issueQuery.data;
  const isReporter = Boolean(issue && issue.reporter?.id === user.id);
  const isAssignee = Boolean(issue && issue.assignee?.id === user.id);

  const usersQuery = useAsyncData(
    (signal) => (isReporter ? getAssignableUsers({ signal }) : Promise.resolve([])),
    [isReporter ? issue?.id : null],
  );

  const submittingRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [serverErrors, setServerErrors] = useState({});

  const handleClearServerError = (field) => {
    setServerErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (payload) => {
    if (!issue || submittingRef.current) return;

    const changes = buildChanges(issue, payload);
    if (Object.keys(changes).length === 0) {
      toast('No changes to save');
      navigate(`/issues/${issue.id}`, { replace: true });
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setFormError('');
    setServerErrors({});

    try {
      await updateIssue(issue.id, changes);
      toast.success('Issue updated');
      navigate(`/issues/${issue.id}`, { replace: true });
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setServerErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) {
        const message = getErrorMessage(error, 'Could not save your changes. Please try again.');
        setFormError(message);
        toast.error(message);
      }
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (!hasValidId) {
    return (
      <Card>
        <ErrorState
          title="Invalid issue ID"
          message="The issue link appears to be malformed. Return to All Issues to choose an existing issue."
        />
        <div className="flex justify-center pb-8">
          <Button as={Link} to="/issues" variant="secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to All Issues
          </Button>
        </div>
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
          <div className="flex justify-center pb-8">
            <Button as={Link} to="/issues" variant="secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to All Issues
            </Button>
          </div>
        </Card>
      );
    }
    return (
      <Card>
        <ErrorState
          title="Could not load issue"
          message={getErrorMessage(issueQuery.error, 'Unable to load issue for editing.')}
          onRetry={issueQuery.reload}
        />
      </Card>
    );
  }

  if (issueQuery.isLoading || !issue) {
    return (
      <div className="mx-auto max-w-3xl space-y-6" aria-label="Loading issue" aria-busy="true">
        <Skeleton className="h-8 w-40" />
        <Card className="space-y-4 p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-10 w-full" />
        </Card>
      </div>
    );
  }

  if (!isReporter) {
    return (
      <Card>
        <EmptyState
          icon={ShieldAlert}
          title="You don't have permission to edit this issue"
          description={
            isAssignee
              ? 'Only the reporter can edit issue details. As the assignee, you can update the status on the Issue Details page.'
              : 'Only the reporter can edit this issue.'
          }
          action={
            <Button as={Link} to={`/issues/${issue.id}`} variant="secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Issue Details
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={`/issues/${issue.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Issue Details
        </Link>
        <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-900">Edit Issue</h2>
        <p className="mt-1 text-sm text-slate-500">
          Update the details, status, priority, or assignee for this issue.
        </p>
      </div>

      <Card>
        <CardHeader title="Issue details" />
        <div className="p-5 sm:p-6">
          <IssueForm
            key={issue.id}
            mode="edit"
            initialValues={{
              title: issue.title,
              description: issue.description,
              category: issue.category,
              priority: issue.priority,
              status: issue.status,
              assignee: issue.assignee?.id ?? '',
            }}
            fallbackAssignee={issue.assignee}
            users={usersQuery.data ?? []}
            usersLoading={usersQuery.isLoading}
            usersLoadError={Boolean(usersQuery.error)}
            isSubmitting={isSubmitting}
            formError={formError}
            serverErrors={serverErrors}
            onClearServerError={handleClearServerError}
            onSubmit={handleSubmit}
            cancelTo={`/issues/${issue.id}`}
          />
        </div>
      </Card>
    </div>
  );
}

