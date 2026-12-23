import { StageMarker, type StageState } from '../../../shared/components/stage/Stage';
import { cx } from '../../../shared/utils/cx';
import type { StudyPath } from '../study-path-data';

const columns = [17, 50, 83];
const rowHeight = 190;
const firstRow = 110;

/** Stages run left to right, then back, three to a row. x is a percentage and y is in pixels. */
function position(index: number) {
  const row = Math.floor(index / 3);
  const column = index % 3;
  return { x: columns[row % 2 ? 2 - column : column], y: firstRow + row * rowHeight };
}

function trail(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const { x, y } = position(index);
    if (index === 0) return `M${x} ${y}`;
    const previous = position(index - 1);
    if (previous.y === y) return `L${x} ${y}`;
    const bend = x > 50 ? x + 14 : x - 14;
    return `C${bend} ${previous.y} ${bend} ${y} ${x} ${y}`;
  }).join(' ');
}

const stateLabels: Record<StageState, string> = { done: 'finished', current: 'current stage', locked: 'locked' };

export function PathMap({ path, selected, onSelect }: {
  path: StudyPath;
  selected: number;
  onSelect: (index: number) => void;
}) {
  const { stages } = path;
  const finished = stages.filter((stage) => stage.state === 'done').length;
  const height = firstRow + Math.ceil(stages.length / 3) * rowHeight - 50;

  return (
    <div className="card relative min-w-0 flex-1 overflow-hidden bg-paper" style={{ height, minHeight: height }}>
      <svg
        aria-hidden="true"
        viewBox={`0 0 100 ${height}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        fill="none"
        strokeWidth="12"
        strokeLinecap="round"
      >
        <path d={trail(stages.length)} className="stroke-line" vectorEffect="non-scaling-stroke" />
        <path d={trail(finished + 1)} className="stroke-accent" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-x-6 top-5 flex items-baseline justify-between gap-3">
        <strong className="text-heading">{path.name}</strong>
        <span className="text-label text-muted">{finished} of {stages.length} stages finished</span>
      </div>
      <ol>
        {stages.map((stage, index) => {
          const { x, y } = position(index);
          return (
            <li key={stage.name} className="absolute w-[31%] max-w-[140px] -translate-x-1/2" style={{ left: `${x}%`, top: y - 25 }}>
              <button
                type="button"
                aria-label={`Stage ${index + 1}, ${stage.name}, ${stateLabels[stage.state]}`}
                aria-pressed={index === selected}
                onClick={() => onSelect(index)}
                className="flex w-full flex-col items-center gap-2.5 rounded-control text-label font-semibold"
              >
                <StageMarker
                  number={index + 1}
                  state={stage.state}
                  isTest={stage.isTest}
                  className={cx(index === selected && 'ring-4 ring-accent-ring')}
                />
                <span className="rounded bg-paper px-1">
                  {stage.name}
                  <span className="block text-caption font-normal text-muted">{stage.detail}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
