import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthProvider';

const navItems = ['Dashboard', 'My Notebooks', 'AI Tutor', 'Mock Tests', 'Study Path', 'Analytics', 'Settings'];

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
    <aside className="w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col min-h-screen">
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-tila-brand text-white font-bold flex items-center justify-center">T</div>
          <div>
            <div className="font-bold text-slate-900 leading-tight">TILA</div>
            <div className="text-[11px] text-slate-500">Intelligent Learning</div>
          </div>
        </div>

        <button
          type="button"
          className="mt-5 w-full rounded-xl bg-tila-brand text-white text-sm font-semibold py-2.5 hover:bg-tila-brandHover transition-colors"
        >
          + New Notebook
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((label) => (
          <Link
            key={label}
            to="/dashboard"
            aria-current={label === 'Dashboard' ? 'page' : undefined}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors bg-tila-brandSoft text-tila-brand"
          >
            <span className="w-5 text-center opacity-70">•</span>
            {label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3 relative">
        <button
          type="button"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50"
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
          <div className="absolute left-3 right-3 bottom-16 bg-white border border-slate-200 rounded-xl shadow-lg p-4 z-20">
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
