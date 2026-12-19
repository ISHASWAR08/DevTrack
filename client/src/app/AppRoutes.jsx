import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Spinner, { FullPageLoader } from '../components/ui/Spinner';
import ProtectedRoute from '../features/auth/ProtectedRoute';
import PublicOnlyRoute from '../features/auth/PublicOnlyRoute';
import AppLayout from '../layouts/AppLayout';

const LoginPage = lazy(() => import('../features/auth/LoginPage'));
const RegisterPage = lazy(() => import('../features/auth/RegisterPage'));
const DashboardPage = lazy(() => import('../features/dashboard/DashboardPage'));
const AllIssuesPage = lazy(() => import('../features/issues/AllIssuesPage'));
const MyIssuesPage = lazy(() => import('../features/issues/MyIssuesPage'));
const CreateIssuePage = lazy(() => import('../features/issues/CreateIssuePage'));
const IssueDetailsPage = lazy(() => import('../features/issues/IssueDetailsPage'));
const EditIssuePage = lazy(() => import('../features/issues/EditIssuePage'));

function RouteLoader() {
  return (
    <div className="flex min-h-[16rem] items-center justify-center" role="status" aria-label="Loading page">
      <Spinner className="h-6 w-6 text-indigo-600" />
    </div>
  );
}

const withSuspense = (element, fallback = <RouteLoader />) => (
  <Suspense fallback={fallback}>{element}</Suspense>
);

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={withSuspense(<LoginPage />, <FullPageLoader />)} />
        <Route path="/register" element={withSuspense(<RegisterPage />, <FullPageLoader />)} />
      </Route>

      {/* ProtectedRoute guards auth; AppLayout renders sidebar + header around every page. */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={withSuspense(<DashboardPage />)} />
          <Route path="/issues" element={withSuspense(<AllIssuesPage />)} />
          <Route path="/issues/new" element={withSuspense(<CreateIssuePage />)} />
          <Route path="/issues/:id" element={withSuspense(<IssueDetailsPage />)} />
          <Route path="/issues/:id/edit" element={withSuspense(<EditIssuePage />)} />
          <Route path="/my-issues" element={withSuspense(<MyIssuesPage />)} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
