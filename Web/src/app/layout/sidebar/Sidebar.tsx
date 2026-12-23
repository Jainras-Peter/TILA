import { useEffect, useState } from 'react';
import {
  ChartColumn, ClipboardCheck, GraduationCap, House, Menu, Notebook, Route, Settings, X,
} from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthProvider';
import { paths } from '../../core/paths';
import { Avatar } from '../../shared/components/avatar/Avatar';
import { Button } from '../../shared/components/button/Button';
import { Wordmark } from '../../shared/components/wordmark/Wordmark';
import { cx } from '../../shared/utils/cx';

const items = [
  { label: 'Dashboard', to: paths.dashboard, icon: House },
  { label: 'Notebooks', to: paths.notebooks, icon: Notebook },
  { label: 'AI Tutor', to: paths.tutor, icon: GraduationCap },
  { label: 'Mock tests', to: paths.mockTests, icon: ClipboardCheck },
  { label: 'Study path', to: paths.studyPath, icon: Route },
  { label: 'Analytics', to: paths.analytics, icon: ChartColumn },
  { label: 'Settings', to: paths.settings, icon: Settings },
];

export function Sidebar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="flex flex-col border-b bg-paper px-4 py-3 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:overflow-y-auto md:border-b-0 md:border-r md:py-5">
      <div className="flex items-center justify-between px-2">
        <Wordmark to={paths.dashboard} label="Tila dashboard" />
        <Button
          variant="quiet"
          iconOnly
          className="md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="app-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </Button>
      </div>

      <div id="app-menu" className={cx('flex-1 flex-col gap-5 pt-4 md:flex', open ? 'flex' : 'hidden')}>
        <nav aria-label="Main" className="flex flex-col gap-0.5">
          {items.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === paths.dashboard}
              className={({ isActive }) => cx(
                'flex min-h-11 items-center gap-3 rounded-control px-3 hover:bg-fill',
                isActive ? 'bg-fill font-semibold' : 'font-medium',
              )}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <Link to={paths.settings} className="mt-auto flex min-h-11 items-center gap-3 rounded-control px-2 text-label font-semibold hover:bg-fill">
          <Avatar name={user?.name ?? ''} size="sm" className="rounded-full" />
          <span className="truncate">{user?.name}</span>
        </Link>
      </div>
    </div>
  );
}
