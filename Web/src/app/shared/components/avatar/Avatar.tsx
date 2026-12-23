import { cx } from '../../utils/cx';

const sizes = {
  sm: 'size-7 rounded-control text-caption',
  md: 'size-10 rounded-card text-label',
  lg: 'size-12 rounded-xl text-heading',
  xl: 'size-[60px] rounded-2xl text-subtitle',
};

export function Avatar({ name, size = 'md', className }: {
  name: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx('inline-flex shrink-0 items-center justify-center bg-fill font-semibold text-ink', sizes[size], className)}
    >
      {(name.trim().charAt(0) || 'N').toUpperCase()}
    </span>
  );
}
