import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthProvider';
import { notebookListPath } from '../../features/notebook/notebook-api';

const futureItems = ['AI Tutor', 'Mock Tests', 'Study Path', 'Analytics', 'Settings'];
const navItems = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'My Notebooks', to: notebookListPath },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');

  async function signOut() {
    setSigningOut(true);
    setError('');
    try {
      await logout();
      navigate('/', { replace: true });
    } catch {
      setError('Could not sign out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <aside className="flex shrink-0 flex-col border-b border-slate-200 bg-white md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between gap-3 px-4 py-4 md:block md:px-5 md:pt-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-tila-brand text-white font-bold flex items-center justify-center">T</div>
          <div>
            <div className="font-bold text-slate-900 leading-tight">TILA</div>
            <div className="text-[11px] text-slate-500">Intelligent Learning</div>
          </div>
        </div>

        <Link
          to={`${notebookListPath}/new`}
          className="block rounded-xl bg-tila-brand px-3 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-tila-brandHover md:mt-5 md:w-full"
        >
          + New Notebook
        </Link>
      </div>

      <nav aria-label="Dashboard navigation" className="flex flex-1 gap-1 px-3 md:flex-col">
        {navItems.map(({ label, to }) => (
          <NavLink
            key={label}
            to={to}
            end={to === '/dashboard'}
            className={({ isActive }) => `rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-tila-brandSoft text-tila-brand' : 'text-slate-700 hover:bg-slate-50'}`}
          >
            {label}
          </NavLink>
        ))}
        {futureItems.map((label) => (
          <Link key={label} to="/dashboard" className="hidden rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 md:block">
            {label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3 relative">
        <button
          type="button"
          className="hidden w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 md:flex"
        >
          <span className="w-5 text-center">⌕</span>
          Search
        </button>

        <button
          type="button"
          onClick={() => setProfileOpen(!profileOpen)}
          aria-expanded={profileOpen}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <span className="w-7 h-7 rounded-full bg-tila-brandSoft text-tila-brand flex items-center justify-center text-xs font-bold">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </span>
          <span className="truncate">User Profile</span>
        </button>

        {profileOpen && (
          <div className="absolute left-3 right-3 top-full z-20 rounded-xl border border-slate-200 bg-white p-4 shadow-lg md:bottom-16 md:top-auto">
            <div className="text-sm font-semibold text-slate-900 truncate">{user?.name}</div>
            <div className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</div>
            <div className="text-xs text-slate-400 truncate mt-0.5">&#64;{user?.username}</div>
            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              className="mt-3 w-full rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 py-2 hover:bg-slate-50"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
