import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { PAGE_SIZE_OPTIONS } from '../constants';

export default function Pagination({ pagination, onPageChange, onLimitChange, disabled = false }) {
  if (!pagination || pagination.total === 0) return null;

  const { page, limit, total, totalPages } = pagination;
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotalPages);
  const start = (safePage - 1) * limit + 1;
  const end = Math.min(safePage * limit, total);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
        <p>
          Showing <span className="font-medium text-slate-900">{start}</span>–
          <span className="font-medium text-slate-900">{end}</span> of{' '}
          <span className="font-medium text-slate-900">{total}</span>{' '}
          {total === 1 ? 'issue' : 'issues'}
        </p>

        <div className="flex items-center gap-2">
          <label htmlFor="issues-per-page" className="text-xs text-slate-500">
            Per page
          </label>
          <select
            id="issues-per-page"
            value={limit}
            disabled={disabled}
            onChange={(event) => onLimitChange(Number(event.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <span className="text-xs font-medium text-slate-500">
          Page {safePage} of {safeTotalPages}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => onPageChange(safePage - 1)}
            disabled={disabled || safePage <= 1}
            className="px-3 py-1.5 text-xs"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="secondary"
            onClick={() => onPageChange(safePage + 1)}
            disabled={disabled || safePage >= safeTotalPages}
            className="px-3 py-1.5 text-xs"
            aria-label="Next page"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

