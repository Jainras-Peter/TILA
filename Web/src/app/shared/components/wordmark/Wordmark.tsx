import { Link } from 'react-router-dom';
import { cx } from '../../utils/cx';

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx('flex size-[30px] shrink-0 items-center justify-center rounded-[9px] bg-ink text-label font-semibold text-surface', className)}
    >
      T
    </span>
  );
}

export function Wordmark({ to = '/', label = 'Tila home' }: { to?: string; label?: string }) {
  return (
    <Link to={to} aria-label={label} className="inline-flex min-h-11 items-center gap-2.5 text-subtitle font-semibold">
      <BrandMark />
      Tila
    </Link>
  );
}
