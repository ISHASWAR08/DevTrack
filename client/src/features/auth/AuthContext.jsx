import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import * as authApi from './authApi';
import { setUnauthorizedHandler } from '../../lib/api';

export const AuthContext = createContext(null);

// status: 'loading' (restoring session) | 'authenticated' | 'unauthenticated'
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');

  // Restore the session from the HTTP-only cookie via GET /auth/me.
  useEffect(() => {
    let ignore = false;
    authApi
      .getCurrentUser()
      .then((currentUser) => {
        if (ignore) return;
        setUser(currentUser);
        setStatus('authenticated');
      })
      .catch(() => {
        if (ignore) return;
        setUser(null);
        setStatus('unauthenticated');
      });
    return () => {
      ignore = true;
    };
  }, []);

  // If any later API call returns 401, drop the session; ProtectedRoute redirects to /login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setStatus('unauthenticated');
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (credentials) => {
    const loggedInUser = await authApi.login(credentials);
    setUser(loggedInUser);
    setStatus('authenticated');
    return loggedInUser;
  }, []);

  const register = useCallback(async (details) => {
    const newUser = await authApi.register(details);
    setUser(newUser);
    setStatus('authenticated');
    return newUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      // Clear local state even if the request fails so the UI never shows a stale session.
      setUser(null);
      setStatus('unauthenticated');
    }
  }, []);

  const value = useMemo(
    () => ({ user, status, login, register, logout }),
    [user, status, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}