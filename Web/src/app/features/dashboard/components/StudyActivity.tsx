import { Check } from 'lucide-react';
import { BarChart } from '../../../shared/components/bar-chart/BarChart';
import { cx } from '../../../shared/utils/cx';
import { formatMinutes } from '../../../shared/utils/format';
import { dailyGoalMinutes, studyDays } from '../dashboard-data';

const total = studyDays.reduce((sum, day) => sum + day.value, 0);
const streak = studyDays.filter((day) => day.value > 0).length;

export function StudyTime() {
  return (
    <section aria-labelledby="study-time" className="card space-y-5 p-6 lg:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="study-time" className="text-heading">Study time</h2>
        <p className="text-label text-muted">
          <strong className="text-ink">{formatMinutes(total)}</strong> in the last 7 days
        </p>
      </div>
      <BarChart
        bars={studyDays}
        goal={{ value: dailyGoalMinutes, label: `Goal ${dailyGoalMinutes} min` }}
        description={`Minutes studied each day. ${studyDays.map((day) => `${day.label} ${day.value}`).join(', ')}. The daily goal is ${dailyGoalMinutes}.`}
      />
    </section>
  );
}

export function StudyStreak() {
  return (
    <section aria-labelledby="study-streak" className="card flex flex-col justify-between gap-5 p-6">
      <h2 id="study-streak" className="text-heading">Study streak</h2>
      <p className="flex items-baseline gap-2.5">
        <span className="text-figure font-semibold">{streak}</span>
        <strong>days in a row</strong>
      </p>
      <div className="flex gap-1" aria-hidden="true">
        {studyDays.map((day) => (
          <span key={day.label} className="flex min-w-0 flex-1 flex-col items-center gap-1.5 text-caption text-muted">
            <span className={cx(
              'flex aspect-square w-full max-w-7 items-center justify-center rounded-control',
              day.value ? 'bg-accent text-surface' : 'border border-field',
            )}>
              {day.value > 0 && <Check size={16} />}
            </span>
            {day.current ? 'Now' : day.label.slice(0, 2)}
          </span>
        ))}
      </div>
    </section>
  );
}
