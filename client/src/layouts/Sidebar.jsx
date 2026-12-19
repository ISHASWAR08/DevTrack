import { Link, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import Brand from '../components/ui/Brand';
import { NAV_ITEMS } from './navigation';

export default function Sidebar({ isOpen, onClose }) {
  const { pathname } = useLocation();

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        id="app-sidebar"
        aria-label="Primary"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Brand dark />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map(({ to, label, icon: Icon, isActive }) => {
            const active = isActive(pathname);
            return (
              <Link
                key={to}
                to={to}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-navy-700 text-white'
                    : 'text-slate-400 hover:bg-navy-800 hover:text-white'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'text-indigo-400' : ''}`} />
                {label}
              </Link>
            );
          })}
        </nav>

        <p className="px-5 py-4 text-xs text-slate-500">Report. Track. Resolve.</p>
      </aside>
    </>
  );
}