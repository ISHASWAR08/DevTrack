import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../features/auth/ProtectedRoute';
import PublicOnlyRoute from '../features/auth/PublicOnlyRoute';
import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';
import DashboardPage from '../features/dashboard/DashboardPage';
import AllIssuesPage from '../features/issues/AllIssuesPage';
import MyIssuesPage from '../features/issues/MyIssuesPage';
import AppLayout from '../layouts/AppLayout';
import ComingSoonPage from '../pages/ComingSoonPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* ProtectedRoute guards auth; AppLayout renders sidebar + header around every page. */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/issues" element={<AllIssuesPage />} />
          <Route path="/my-issues" element={<MyIssuesPage />} />
          {/* Temporary stubs, replaced in Batch 3B */}
          <Route path="/issues/new" element={<ComingSoonPage />} />
          <Route path="/issues/:id" element={<ComingSoonPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}