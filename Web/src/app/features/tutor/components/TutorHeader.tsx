import { Link } from 'react-router-dom';
import { paths } from '../../../core/paths';
import { cx } from '../../../shared/utils/cx';

const tabs = [
  { label: 'Agents', to: paths.tutor },
  { label: 'Skills', to: paths.skills },
] as const;

export function TutorHeader({ tab }: { tab: (typeof tabs)[number]['label'] }) {
  return (
    <header className="space-y-3">
      <h1 className="text-title">AI Tutor</h1>
      <nav aria-label="AI Tutor" className="flex gap-7 border-b">
        {tabs.map(({ label, to }) => (
          <Link
            key={label}
            to={to}
            aria-current={label === tab ? 'page' : undefined}
            className={cx(
              '-mb-px inline-flex min-h-11 items-center border-b-2 font-semibold',
              label === tab ? 'border-ink' : 'border-transparent text-muted hover:text-ink',
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
