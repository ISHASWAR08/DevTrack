import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import Button from '../../components/ui/Button';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-xl p-10">
      <h1 className="text-2xl font-bold">Signed in as {user.name}</h1>
      <p className="mt-1 text-slate-500">{user.email}</p>
      <p className="mt-6 text-sm text-slate-500">Dashboard coming in Batch 2.</p>
      <Button variant="secondary" className="mt-6" onClick={handleLogout}>
        Log out
      </Button>
    </div>
  );
}