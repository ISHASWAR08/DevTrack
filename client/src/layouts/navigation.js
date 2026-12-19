import { CirclePlus, LayoutDashboard, ListTodo, UserCheck } from 'lucide-react';

const underPath = (to) => (pathname) => pathname === to || pathname.startsWith(`${to}/`);

// Single source of truth for the sidebar AND the header title.
export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, isActive: underPath('/dashboard') },
  {
    to: '/issues',
    label: 'All Issues',
    icon: ListTodo,
    // Issue details/edit pages belong to "All Issues", but /issues/new has its own item.
    isActive: (pathname) => underPath('/issues')(pathname) && pathname !== '/issues/new',
  },
  { to: '/my-issues', label: 'My Issues', icon: UserCheck, isActive: underPath('/my-issues') },
  { to: '/issues/new', label: 'Create Issue', icon: CirclePlus, isActive: (p) => p === '/issues/new' },
];

export function getPageTitle(pathname) {
  const exact = NAV_ITEMS.find((item) => item.to === pathname);
  if (exact) return exact.label;
  if (/^\/issues\/[^/]+\/edit$/.test(pathname)) return 'Edit Issue';
  if (/^\/issues\/[^/]+$/.test(pathname)) return 'Issue Details';
  return 'DevTrack';
}