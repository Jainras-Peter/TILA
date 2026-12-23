import { cx } from '../../utils/cx';

/** Decorative: always show the same numbers as text beside it. */
export function ProgressBar({ value, max, className }: { value: number; max: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cx('block h-2 overflow-hidden rounded bg-line', className)}>
      <span className="block h-full rounded bg-accent" style={{ width: `${(value / max) * 100}%` }} />
    </span>
  );
}

export function TopicScore({ topic, value, max }: { topic: string; value: number; max: number }) {
  return (
    <div className="space-y-2 border-t py-3.5">
      <div className="flex justify-between gap-3">
        <strong>{topic}</strong>
        <span className="text-muted">{value} of {max}</span>
      </div>
      <ProgressBar value={value} max={max} />
    </div>
  );
}
