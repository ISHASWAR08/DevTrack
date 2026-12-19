import { Link } from 'react-router-dom';
import { CircleCheck, CircleDot, Clock, Layers, UserCheck } from 'lucide-react';
import Button from '../../components/ui/Button';
import Card, { CardHeader } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Skeleton from '../../components/ui/Skeleton';
import { getErrorMessage } from '../../lib/errors';
import { useAsyncData } from '../../lib/useAsyncData';
import { useAuth } from '../auth/useAuth';
import { listIssues } from '../issues/issuesApi';
import { getDashboardStats } from './dashboardApi';
import PriorityChart from './components/PriorityChart';
import RecentIssuesTable from './components/RecentIssuesTable';
import StatCard from './components/StatCard';
import StatusChart from './components/StatusChart';

const RECENT_LIMIT = 5;

const getStatCards = (stats) => [
  { label: 'Total issues', value: stats?.total, icon: Layers, tone: 'indigo' },
  { label: 'Open', value: stats?.byStatus.Open, icon: CircleDot, tone: 'blue' },
  { label: 'In progress', value: stats?.byStatus['In Progress'], icon: Clock, tone: 'amber' },
  { label: 'Resolved', value: stats?.byStatus.Resolved, icon: CircleCheck, tone: 'emerald' },
  { label: 'Assigned to me', value: stats?.assignedToMe, icon: UserCheck, tone: 'slate' },
];

const createIssueButton = (
  <Button as={Link} to="/issues/new">
    Create issue
  </Button>
);

function ChartPanel({ isLoading, isEmpty, children }) {
  if (isLoading) return <Skeleton className="h-52 w-full" />;
  if (isEmpty) {
    return (
      <EmptyState
        title="No issues yet"
        description="Charts appear once the first issue is reported."
        action={createIssueButton}
      />
    );
  }
  return children;
}

export default function DashboardPage() {
  const { user } = useAuth();
  // Two independent requests: one failing never blanks the other half of the page.
  const stats = useAsyncData(getDashboardStats);
  const recent = useAsyncData(() => listIssues({ limit: RECENT_LIMIT }));

  const statsLoading = stats.isLoading || !stats.data;
  const isEmpty = stats.data?.total === 0;

  const renderRecent = () => {
    if (recent.error) {
      return (
        <ErrorState
          message={getErrorMessage(recent.error, 'Could not load recent issues.')}
          onRetry={recent.reload}
        />
      );
    }
    if (recent.isLoading || !recent.data) {
      return (
        <div className="space-y-3 p-5">
          {Array.from({ length: RECENT_LIMIT }, (_, index) => (
            <Skeleton key={index} className="h-11 w-full" />
          ))}
        </div>
      );
    }
    if (recent.data.issues.length === 0) {
      return (
        <EmptyState
          title="No issues reported yet"
          description="Create the first issue to start tracking work."
          action={createIssueButton}
        />
      );
    }
    return <RecentIssuesTable issues={recent.data.issues} />;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Welcome back, {user.name.split(' ')[0]}
        </h2>
        <p className="mt-1 text-sm text-slate-500">Here is where your team's issues stand today.</p>
      </div>

      {stats.error ? (
        <Card>
          <ErrorState
            title="Could not load statistics"
            message={getErrorMessage(stats.error, 'Dashboard statistics are unavailable.')}
            onRetry={stats.reload}
          />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {getStatCards(stats.data).map((card) => (
              <StatCard key={card.label} {...card} isLoading={statsLoading} />
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Issues by status" description="Current workflow distribution" />
              <div className="p-5">
                <ChartPanel isLoading={statsLoading} isEmpty={isEmpty}>
                  <StatusChart byStatus={stats.data?.byStatus} />
                </ChartPanel>
              </div>
            </Card>
            <Card>
              <CardHeader title="Issues by priority" description="How urgent the backlog is" />
              <div className="p-5">
                <ChartPanel isLoading={statsLoading} isEmpty={isEmpty}>
                  <PriorityChart byPriority={stats.data?.byPriority} />
                </ChartPanel>
              </div>
            </Card>
          </div>
        </>
      )}

      <Card>
        <CardHeader
          title="Recent issues"
          description="Latest reported across the workspace"
          action={
            <Link to="/issues" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
              View all
            </Link>
          }
        />
        {renderRecent()}
      </Card>
    </div>
  );
}