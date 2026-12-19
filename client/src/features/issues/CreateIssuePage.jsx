import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import Card, { CardHeader } from '../../components/ui/Card';
import { getErrorMessage, getFieldErrors } from '../../lib/errors';
import { useAsyncData } from '../../lib/useAsyncData';
import IssueForm from './components/IssueForm';
import { createIssue, getAssignableUsers } from './issuesApi';

export default function CreateIssuePage() {
  const navigate = useNavigate();
  const usersQuery = useAsyncData((signal) => getAssignableUsers({ signal }), []);

  const submittingRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [serverErrors, setServerErrors] = useState({});

  const handleClearServerError = (field) => {
    setServerErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (payload) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setFormError('');
    setServerErrors({});

    try {
      const created = await createIssue(payload);
      toast.success('Issue created');
      navigate(`/issues/${created.id}`);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setServerErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) {
        const message = getErrorMessage(error, 'Could not create the issue. Please try again.');
        setFormError(message);
        toast.error(message);
      }
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/issues"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to All Issues
        </Link>
        <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-900">
          Create Issue
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Report a bug, feature request, or improvement for your team to track.
        </p>
      </div>

      <Card>
        <CardHeader
          title="Issue details"
          description="New issues start with the Open status."
        />
        <div className="p-5 sm:p-6">
          <IssueForm
            mode="create"
            users={usersQuery.data ?? []}
            usersLoading={usersQuery.isLoading}
            usersLoadError={Boolean(usersQuery.error)}
            isSubmitting={isSubmitting}
            formError={formError}
            serverErrors={serverErrors}
            onClearServerError={handleClearServerError}
            onSubmit={handleSubmit}
            cancelTo="/issues"
          />
        </div>
      </Card>
    </div>
  );
}

