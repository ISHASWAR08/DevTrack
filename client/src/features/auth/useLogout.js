import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from './useAuth';
import { getErrorMessage } from '../../lib/errors';

export function useLogout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Logout failed. Please try again.'));
      setIsLoggingOut(false);
    }
  }, [logout, navigate]);

  return { handleLogout, isLoggingOut };
}