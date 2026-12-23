import { ClipboardCheck, Layers, ListChecks, Network, Route, TextAlignStart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { paths } from '../../../core/paths';
import { cx } from '../../../shared/utils/cx';

const tools = [
  { label: 'Mock test', icon: ClipboardCheck, to: paths.newMockTest },
  { label: 'Study path', icon: Route, to: paths.newStudyPath },
  { label: 'Summary', icon: TextAlignStart },
  { label: 'Flashcards', icon: Layers },
  { label: 'Quick quiz', icon: ListChecks },
  { label: 'Mind map', icon: Network },
];

const tile = 'flex min-h-[84px] flex-col justify-between gap-2 rounded-control border bg-surface p-3.5 text-label font-semibold';

export function CreatePanel() {
  return (
    <>
      <ul className="grid grid-cols-2 gap-2">
        {tools.map(({ label, icon: Icon, to }) => (
          <li key={label}>
            {to ? (
              <Link to={to} className={cx(tile, 'hover:border-field')}><Icon size={22} />{label}</Link>
            ) : (
              <span className={cx(tile, 'text-muted')}>
                <Icon size={22} />
                <span>{label}<span className="block text-caption font-normal">Coming soon</span></span>
              </span>
            )}
          </li>
        ))}
      </ul>
      <div className="flex min-h-40 flex-1 flex-col items-center justify-center gap-1.5 text-center">
        <strong>Nothing made yet</strong>
        <p className="max-w-[26ch] text-caption text-muted">Add a file, then turn it into a test or a study path.</p>
      </div>
    </>
  );
}
