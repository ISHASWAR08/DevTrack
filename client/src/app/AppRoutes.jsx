import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../features/auth/ProtectedRoute';
import PublicOnlyRoute from '../features/auth/PublicOnlyRoute';
import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';
import DashboardPage from '../features/dashboard/DashboardPage';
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
          {/* Temporary stubs, replaced in Batch 3 */}
          <Route path="/issues" element={<ComingSoonPage />} />
          <Route path="/issues/new" element={<ComingSoonPage />} />
          <Route path="/issues/:id" element={<ComingSoonPage />} />
          <Route path="/my-issues" element={<ComingSoonPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}