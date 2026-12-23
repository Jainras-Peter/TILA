import { Check, Flag } from 'lucide-react';
import { StageList, type StageSummary } from '../../../shared/components/stage/Stage';

const firstSteps: StageSummary[] = [
  { name: 'Add your notes', detail: 'PDFs, text or photos', state: 'current' },
  { name: 'Ask your first question', detail: 'See the page behind the answer', state: 'locked' },
  { name: 'Take a mock test', detail: 'Find your weak topics', state: 'locked', isTest: true },
  { name: 'Build a study path', detail: 'Stages up to your exam', state: 'locked' },
];

export function FirstStepsPanel() {
  return (
    <div className="w-full max-w-[440px] rounded-2xl bg-surface p-10 shadow-window">
      <h2 className="mb-4 text-heading">Getting started</h2>
      <StageList stages={firstSteps} />
    </div>
  );
}

function DoneStop({ x, y, isTest }: { x: number; y: number; isTest?: boolean }) {
  return (
    <>
      <rect x={x - 30} y={y - 30} width="60" height="60" rx={isTest ? 16 : 30} className="fill-surface" />
      <Check x={x - 17} y={y - 17} size={34} className="text-accent" />
    </>
  );
}

/** A study path crossing the panel: finished stages, where you are, and the way to the flag. */
export function StudyPathPanel() {
  return (
    <div
      role="img"
      aria-label="Pick up where you left off. A study path with three stages finished, one in progress and two ahead."
      className="absolute inset-0"
    >
      <svg viewBox="0 0 766 876" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" fill="none">
        <path
          d="M350 580H226a100 100 0 0 1 0-200H590"
          className="stroke-accent-light"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="1 22"
        />
        <path d="M-20 780H540a100 100 0 0 0 0-200H350" className="stroke-surface" strokeWidth="8" />
        <DoneStop x={150} y={780} />
        <DoneStop x={370} y={780} />
        <DoneStop x={540} y={580} isTest />
        <circle cx="330" cy="580" r="58" className="fill-surface" fillOpacity="0.18" />
        <circle cx="330" cy="580" r="42" className="fill-surface" />
        <circle cx="330" cy="580" r="15" className="fill-ink" />
        <circle cx="330" cy="380" r="28" className="fill-accent stroke-accent-light" strokeWidth="4" />
        <circle cx="590" cy="380" r="34" className="fill-accent stroke-accent-light" strokeWidth="4" />
        <Flag x={575} y={365} size={30} className="text-surface" />
      </svg>
      <p className="absolute left-14 top-14 max-w-[420px] text-section font-semibold text-surface">Pick up where you left off</p>
    </div>
  );
}
