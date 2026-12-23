import { Check, Lock } from 'lucide-react';
import { paths } from '../../../core/paths';
import { ButtonLink } from '../../../shared/components/button/Button';
import type { StageState } from '../../../shared/components/stage/Stage';
import { cx } from '../../../shared/utils/cx';
import type { PathStage } from '../study-path-data';

const positionNotes: Record<StageState, string> = { done: ', finished', current: ', you are here', locked: '' };

export function StageDetails({ stage, number, total }: { stage: PathStage; number: number; total: number }) {
  return (
    <section aria-label="Stage details" aria-live="polite" className="card flex flex-col gap-[18px] p-[26px] lg:w-[330px] lg:shrink-0">
      <p className="text-label font-semibold">Stage {number} of {total}{positionNotes[stage.state]}</p>
      <h2 className="text-subtitle">{stage.name}</h2>
      <p className="text-muted">{stage.description}</p>
      <ul>
        {stage.steps.map((step) => (
          <li key={step.title} className="flex items-center gap-3 border-t py-3">
            <span
              className={cx(
                'flex size-6 shrink-0 items-center justify-center rounded-full border text-surface',
                step.done ? 'border-accent bg-accent' : 'border-field',
              )}
            >
              {step.done && <Check size={14} aria-label="Done" />}
            </span>
            <span>
              <strong className="block">{step.title}</strong>
              <span className="block text-caption text-muted">{step.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-2.5">
        {stage.action && <ButtonLink to={stage.action.to}>{stage.action.label}</ButtonLink>}
        {stage.lockedReason && (
          <p className="flex items-center gap-2.5 rounded-control bg-paper px-4 py-3.5 text-label">
            <Lock size={18} />{stage.lockedReason}
          </p>
        )}
        <ButtonLink to={paths.newStudyPath} variant="secondary">Edit this path</ButtonLink>
      </div>
    </section>
  );
}
