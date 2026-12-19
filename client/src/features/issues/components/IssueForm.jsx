import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import {
  CATEGORIES,
  DEFAULT_PRIORITY,
  DEFAULT_STATUS,
  DESCRIPTION_MAX_LENGTH,
  DESCRIPTION_MIN_LENGTH,
  PRIORITIES,
  STATUSES,
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
} from '../constants';

const controlBase =
  'block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500';
const validBorder = 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100';
const errorBorder = 'border-red-400 focus:ring-red-200';

function validateValues(values, isEdit) {
  const errors = {};
  const trimmedTitle = values.title.trim();
  const trimmedDescription = values.description.trim();

  if (trimmedTitle.length < TITLE_MIN_LENGTH || trimmedTitle.length > TITLE_MAX_LENGTH) {
    errors.title = `Title must be ${TITLE_MIN_LENGTH}-${TITLE_MAX_LENGTH} characters`;
  }

  if (
    trimmedDescription.length < DESCRIPTION_MIN_LENGTH ||
    trimmedDescription.length > DESCRIPTION_MAX_LENGTH
  ) {
    errors.description = `Description must be ${DESCRIPTION_MIN_LENGTH}-${DESCRIPTION_MAX_LENGTH} characters`;
  }

  if (!CATEGORIES.includes(values.category)) {
    errors.category = 'Select a category';
  }

  if (!PRIORITIES.includes(values.priority)) {
    errors.priority = 'Select a priority';
  }

  if (isEdit && !STATUSES.includes(values.status)) {
    errors.status = 'Select a status';
  }

  return errors;
}

export default function IssueForm({
  mode = 'create',
  initialValues,
  fallbackAssignee = null,
  users = [],
  usersLoading = false,
  usersLoadError = false,
  isSubmitting = false,
  formError = '',
  serverErrors = {},
  onClearServerError,
  onSubmit,
  submitLabel,
  cancelTo = '/issues',
}) {
  const isEdit = mode === 'edit';
  const titleId = useId();
  const descriptionId = useId();
  const categoryId = useId();
  const priorityId = useId();
  const statusId = useId();
  const assigneeId = useId();

  const [values, setValues] = useState(() => ({
    title: initialValues?.title ?? '',
    description: initialValues?.description ?? '',
    category: initialValues?.category ?? '',
    priority: initialValues?.priority ?? DEFAULT_PRIORITY,
    status: initialValues?.status ?? DEFAULT_STATUS,
    assignee: initialValues?.assignee ?? '',
  }));
  const [clientErrors, setClientErrors] = useState({});

  const errors = { ...serverErrors, ...clientErrors };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setClientErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
    if (serverErrors[name] && onClearServerError) {
      onClearServerError(name);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validateValues(values, isEdit);
    if (Object.keys(nextErrors).length > 0) {
      setClientErrors(nextErrors);
      return;
    }

    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      category: values.category,
      priority: values.priority,
      assignee: values.assignee || null,
    };

    if (isEdit) {
      payload.status = values.status;
    }

    onSubmit(payload);
  };

  const currentAssigneeMissing =
    Boolean(values.assignee) && !users.some((user) => user.id === values.assignee);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor={titleId} className="text-sm font-medium text-slate-700">
            Title <span className="text-red-500">*</span>
          </label>
          <span className="text-xs text-slate-400">
            {values.title.trim().length}/{TITLE_MAX_LENGTH}
          </span>
        </div>
        <input
          id={titleId}
          name="title"
          type="text"
          maxLength={TITLE_MAX_LENGTH}
          placeholder="Short, specific summary of the issue"
          value={values.title}
          onChange={handleChange}
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `${titleId}-error` : undefined}
          className={`${controlBase} ${errors.title ? errorBorder : validBorder}`}
        />
        {errors.title && (
          <p id={`${titleId}-error`} className="mt-1.5 text-sm text-red-600">
            {errors.title}
          </p>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor={descriptionId} className="text-sm font-medium text-slate-700">
            Description <span className="text-red-500">*</span>
          </label>
          <span className="text-xs text-slate-400">
            {values.description.trim().length}/{DESCRIPTION_MAX_LENGTH}
          </span>
        </div>
        <textarea
          id={descriptionId}
          name="description"
          rows={6}
          maxLength={DESCRIPTION_MAX_LENGTH}
          placeholder="Describe steps to reproduce, expected behavior, or context for the team..."
          value={values.description}
          onChange={handleChange}
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? `${descriptionId}-error` : undefined}
          className={`${controlBase} resize-y ${errors.description ? errorBorder : validBorder}`}
        />
        {errors.description && (
          <p id={`${descriptionId}-error`} className="mt-1.5 text-sm text-red-600">
            {errors.description}
          </p>
        )}
      </div>

      <div className={`grid gap-5 sm:grid-cols-2 ${isEdit ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
        <div>
          <label htmlFor={categoryId} className="mb-1.5 block text-sm font-medium text-slate-700">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            id={categoryId}
            name="category"
            value={values.category}
            onChange={handleChange}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? `${categoryId}-error` : undefined}
            className={`${controlBase} ${errors.category ? errorBorder : validBorder}`}
          >
            <option value="">Select category</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p id={`${categoryId}-error`} className="mt-1.5 text-sm text-red-600">
              {errors.category}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={priorityId} className="mb-1.5 block text-sm font-medium text-slate-700">
            Priority
          </label>
          <select
            id={priorityId}
            name="priority"
            value={values.priority}
            onChange={handleChange}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.priority)}
            aria-describedby={errors.priority ? `${priorityId}-error` : undefined}
            className={`${controlBase} ${errors.priority ? errorBorder : validBorder}`}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
          {errors.priority && (
            <p id={`${priorityId}-error`} className="mt-1.5 text-sm text-red-600">
              {errors.priority}
            </p>
          )}
        </div>

        {isEdit && (
          <div>
            <label htmlFor={statusId} className="mb-1.5 block text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              id={statusId}
              name="status"
              value={values.status}
              onChange={handleChange}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.status)}
              aria-describedby={errors.status ? `${statusId}-error` : undefined}
              className={`${controlBase} ${errors.status ? errorBorder : validBorder}`}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {errors.status && (
              <p id={`${statusId}-error`} className="mt-1.5 text-sm text-red-600">
                {errors.status}
              </p>
            )}
          </div>
        )}

        <div>
          <label htmlFor={assigneeId} className="mb-1.5 block text-sm font-medium text-slate-700">
            Assignee
          </label>
          <select
            id={assigneeId}
            name="assignee"
            value={values.assignee}
            onChange={handleChange}
            disabled={isSubmitting || (usersLoading && users.length === 0 && !currentAssigneeMissing)}
            aria-invalid={Boolean(errors.assignee)}
            aria-describedby={errors.assignee ? `${assigneeId}-error` : undefined}
            className={`${controlBase} ${errors.assignee ? errorBorder : validBorder}`}
          >
            <option value="">Unassigned</option>
            {currentAssigneeMissing && (
              <option value={values.assignee}>
                {fallbackAssignee?.id === values.assignee
                  ? fallbackAssignee.name
                  : 'Current assignee'}
              </option>
            )}
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
          {errors.assignee && (
            <p id={`${assigneeId}-error`} className="mt-1.5 text-sm text-red-600">
              {errors.assignee}
            </p>
          )}
        </div>
      </div>

      {usersLoadError && (
        <p className="text-xs text-amber-700">
          Could not load the team list for assignment. You can still save the issue and update the
          assignee later.
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <Button
          as={Link}
          to={cancelTo}
          variant="secondary"
          className={isSubmitting ? 'pointer-events-none opacity-60' : ''}
          aria-disabled={isSubmitting || undefined}
          tabIndex={isSubmitting ? -1 : undefined}
        >
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {submitLabel ?? (isEdit ? 'Save changes' : 'Create issue')}
        </Button>
      </div>
    </form>
  );
}

