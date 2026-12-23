import { Link } from 'react-router-dom';
import { useAuth } from '../../core/auth/AuthProvider';
import { paths } from '../../core/paths';
import { ButtonLink } from '../../shared/components/button/Button';
import { Wordmark } from '../../shared/components/wordmark/Wordmark';

export const landingSections = [
  { label: 'How it helps', to: '#how' },
  { label: 'Practice', to: '#practice' },
  { label: 'Your tutors', to: '#tutors' },
];

export function Navbar() {
  const { ready, user } = useAuth();

  return (
    <header className="public-container flex items-center justify-between gap-7 py-3.5">
      <Wordmark />
      <div className="flex min-h-11 items-center gap-7">
        <nav aria-label="Main" className="hidden gap-7 md:flex">
          {landingSections.map(({ label, to }) => (
            <Link key={to} to={to} className="font-medium hover:text-accent">{label}</Link>
          ))}
        </nav>
        <div className="flex gap-2.5" aria-busy={!ready}>
          {ready && (user ? (
            <ButtonLink to={paths.dashboard}>Dashboard</ButtonLink>
          ) : (
            <>
              <ButtonLink to={paths.login} variant="secondary">Log in</ButtonLink>
              <ButtonLink to={paths.register}>Sign up</ButtonLink>
            </>
          ))}
        </div>
      </div>
    </header>
  );
}
