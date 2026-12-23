import { cx } from '../../utils/cx';

export interface Bar {
  label: string;
  value: number;
  valueLabel: string;
  current?: boolean;
}

/** Vertical bars. With a goal line the values show on hover, otherwise they sit above each bar. */
export function BarChart({ bars, goal, height = 150, description }: {
  bars: readonly Bar[];
  goal?: { value: number; label: string };
  height?: number;
  description: string;
}) {
  const top = Math.max(...bars.map((bar) => bar.value), goal?.value ?? 0, 1);
  const barHeight = (value: number) => Math.round((value / top) * height);

  return (
    <div role="img" aria-label={description}>
      <div className="relative flex border-b border-field">
        {goal && (
          <div className="absolute inset-x-0 border-t border-dashed border-field" style={{ bottom: barHeight(goal.value) }}>
            <span className="absolute bottom-1 left-0 text-caption font-semibold text-muted">{goal.label}</span>
          </div>
        )}
        {bars.map((bar) => (
          <div
            key={bar.label}
            className="group relative flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
            style={{ height: height + 32 }}
          >
            <span
              className={cx(
                'whitespace-nowrap text-caption font-semibold',
                goal && 'rounded bg-ink px-1.5 text-surface transition-opacity',
                goal && !bar.current && 'opacity-0 group-hover:opacity-100',
              )}
            >
              {bar.valueLabel}
            </span>
            <span className="w-6 rounded-t bg-accent" style={{ height: barHeight(bar.value) }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex">
        {bars.map((bar) => (
          <span
            key={bar.label}
            className={cx('flex-1 text-center text-caption', bar.current ? 'font-semibold' : 'text-muted')}
          >
            {bar.label}
          </span>
        ))}
      </div>
    </div>
  );
}
