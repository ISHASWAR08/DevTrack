import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './useAuth';
import { FullPageLoader } from '../../components/ui/Spinner';

export default function PublicOnlyRoute() {
  const { status } = useAuth();

  if (status === 'loading') return <FullPageLoader />;
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}