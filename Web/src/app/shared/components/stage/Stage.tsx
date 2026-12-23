import { Check, Flag } from 'lucide-react';
import { cx } from '../../utils/cx';

export type StageState = 'done' | 'current' | 'locked';

export interface StageSummary {
  name: string;
  detail: string;
  state: StageState;
  isTest?: boolean;
}

const stateStyles: Record<StageState, string> = {
  done: 'border-2 border-accent bg-accent text-surface',
  current: 'border-4 border-accent bg-surface text-accent',
  locked: 'border-2 border-line-strong bg-surface text-muted',
};

/** Round for a study stage, square for a test. */
export function StageMarker({ number, state, isTest, className }: {
  number: number;
  state: StageState;
  isTest?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'flex size-[50px] shrink-0 items-center justify-center text-heading font-semibold',
        isTest ? 'rounded-2xl' : 'rounded-full',
        stateStyles[state],
        className,
      )}
    >
      {state === 'done' ? <Check size={22} /> : isTest ? <Flag size={22} /> : number}
    </span>
  );
}

export function StageList({ stages }: { stages: readonly StageSummary[] }) {
  return (
    <ol>
      {stages.map((stage, index) => (
        <li key={stage.name} className="relative flex h-[72px] items-center gap-[18px]">
          {index < stages.length - 1 && (
            <span
              aria-hidden="true"
              className={cx('absolute left-[21px] top-9 h-[72px] w-2', stage.state === 'done' ? 'bg-accent' : 'bg-line')}
            />
          )}
          <StageMarker number={index + 1} state={stage.state} isTest={stage.isTest} className="relative" />
          <span>
            <strong className="block">{stage.name}</strong>
            <span className="text-label text-muted">{stage.detail}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
