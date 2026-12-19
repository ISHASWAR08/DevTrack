import { useLocation } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import { useAuth } from '../features/auth/useAuth';
import { useLogout } from '../features/auth/useLogout';
import { getPageTitle } from './navigation';

export default function Header({ onMenuClick, isSidebarOpen }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { handleLogout, isLoggingOut } = useLogout();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="-ml-1 rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
          aria-controls="app-sidebar"
          aria-expanded={isSidebarOpen}
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-lg font-semibold text-slate-900">{getPageTitle(pathname)}</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden min-w-0 text-right sm:block">
          <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
        </div>
        <Avatar name={user.name} />
        <Button
          variant="secondary"
          onClick={handleLogout}
          loading={isLoggingOut}
          className="px-3 py-2"
          aria-label="Log out"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}