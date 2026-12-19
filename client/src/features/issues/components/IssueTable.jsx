import { Link } from 'react-router-dom';
import Avatar from '../../../components/ui/Avatar';
import { formatDate } from '../../../lib/format';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';

const headCell = 'px-5 py-3 font-medium';

function PersonCell({ person, emptyLabel }) {
  if (!person) return <span className="text-slate-400">{emptyLabel}</span>;
  return (
    <span className="flex items-center gap-2 text-slate-700">
      <Avatar name={person.name} size="sm" />
      <span className="truncate">{person.name}</span>
    </span>
  );
}

export default function IssueTable({ issues, showReporter = true }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-100 text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className={headCell}>
              Issue
            </th>
            <th scope="col" className={headCell}>
              Priority
            </th>
            <th scope="col" className={headCell}>
              Status
            </th>
            <th scope="col" className={`${headCell} hidden md:table-cell`}>
              Assignee
            </th>
            {showReporter && (
              <th scope="col" className={`${headCell} hidden xl:table-cell`}>
                Reporter
              </th>
            )}
            <th scope="col" className={`${headCell} hidden lg:table-cell`}>
              Created
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {issues.map((issue) => (
            <tr key={issue.id} className="hover:bg-slate-50">
              <td className="px-5 py-3.5">
                <Link
                  to={`/issues/${issue.id}`}
                  className="block max-w-[16rem] truncate font-medium text-slate-900 hover:text-indigo-600 sm:max-w-sm"
                >
                  {issue.title}
                </Link>
                <span className="text-xs text-slate-500">{issue.category}</span>
              </td>
              <td className="px-5 py-3.5">
                <PriorityBadge priority={issue.priority} />
              </td>
              <td className="px-5 py-3.5">
                <StatusBadge status={issue.status} />
              </td>
              <td className="hidden max-w-[13rem] px-5 py-3.5 md:table-cell">
                <PersonCell person={issue.assignee} emptyLabel="Unassigned" />
              </td>
              {showReporter && (
                <td className="hidden max-w-[13rem] px-5 py-3.5 xl:table-cell">
                  <PersonCell person={issue.reporter} emptyLabel="Unknown" />
                </td>
              )}
              <td className="hidden whitespace-nowrap px-5 py-3.5 text-slate-500 lg:table-cell">
                {formatDate(issue.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

