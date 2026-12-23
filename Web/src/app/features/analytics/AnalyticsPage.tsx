import { useState } from 'react';
import { Page } from '../../layout/page/Page';
import { BarChart } from '../../shared/components/bar-chart/BarChart';
import { OptionButton } from '../../shared/components/form/Choice';
import { PageHeader } from '../../shared/components/page-header/PageHeader';
import { ProgressBar } from '../../shared/components/progress-bar/ProgressBar';
import { SubjectMark } from '../../shared/components/subject-mark/SubjectMark';
import { sampleSubjects } from '../../shared/subjects';
import { formatMinutes, plural } from '../../shared/utils/format';
import { subjectStats, weekLabels, type SubjectStats } from './analytics-data';

const busiestWeek = Math.max(...subjectStats.flatMap((stats) => stats.weeklyMinutes));

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const averageMark = (marks: number[]) => (marks.length ? `${Math.round(sum(marks) / marks.length)}%` : 'None yet');

function Figure({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex-1 basis-44 space-y-1.5 px-6 py-5">
      <dt className="text-label font-semibold text-muted">{label}</dt>
      <dd className="text-title font-semibold">{value}</dd>
    </div>
  );
}

function WeakTopics({ shown }: { shown: SubjectStats[] }) {
  const topics = shown
    .flatMap(({ subject, weakTopics }) => weakTopics.map((topic) => ({ subject, ...topic })))
    .sort((a, b) => a.correct / a.total - b.correct / b.total);

  return (
    <section aria-labelledby="weak-topics" className="card min-w-0 px-6 pb-3 pt-6">
      <h2 id="weak-topics" className="mb-3.5 text-heading">Topics to go over</h2>
      {topics.length ? (
        <ul>
          {topics.map((topic) => (
            <li key={topic.topic} className="flex items-center gap-3.5 border-t py-3">
              <SubjectMark color={sampleSubjects[topic.subject]} />
              <strong className="min-w-0 flex-1">{topic.topic}</strong>
              <ProgressBar value={topic.correct} max={topic.total} className="w-24" />
              <span className="w-12 text-right text-label">{topic.correct} of {topic.total}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-t py-3.5 text-muted">Take a mock test in this subject to see which topics need work.</p>
      )}
    </section>
  );
}

function SubjectRow({ stats }: { stats: SubjectStats }) {
  return (
    <article className="grid items-center gap-x-6 gap-y-3 border-t px-6 py-4 first:border-t-0 sm:grid-cols-2 lg:grid-cols-[2fr_1.5fr_1fr_2fr]">
      <h3 className="flex items-center gap-3"><SubjectMark color={sampleSubjects[stats.subject]} />{stats.subject}</h3>
      <div className="flex items-end gap-3 text-label">
        <span aria-hidden="true" className="flex h-[34px] items-end gap-[3px]">
          {stats.weeklyMinutes.map((minutes, week) => (
            <span key={week} className="w-2.5 rounded-t-sm bg-accent" style={{ height: Math.max(2, (minutes / busiestWeek) * 34) }} />
          ))}
        </span>
        <span>
          <strong className="block">{formatMinutes(sum(stats.weeklyMinutes))}</strong>
          <span className="text-muted">in 4 weeks</span>
        </span>
      </div>
      <p className="text-label">
        <strong className="block">{averageMark(stats.testMarks)}</strong>
        <span className="text-muted">{plural(stats.testMarks.length, 'mock test')}</span>
      </p>
      <p className="text-label">
        <strong className="block">{stats.next.title}</strong>
        <span className="text-muted">{stats.next.reason}</span>
      </p>
    </article>
  );
}

export function AnalyticsPage() {
  const [subject, setSubject] = useState<string>();
  const shown = subject ? subjectStats.filter((stats) => stats.subject === subject) : subjectStats;
  const marks = shown.flatMap((stats) => stats.testMarks);
  const weeks = weekLabels.map((label, week) => {
    const minutes = sum(shown.map((stats) => stats.weeklyMinutes[week]));
    return { label, value: minutes, valueLabel: formatMinutes(minutes) };
  });

  return (
    <Page className="space-y-6">
      <PageHeader title="Analytics" />
      <div role="group" aria-label="Subject" className="flex flex-wrap gap-2">
        <OptionButton selected={!subject} onClick={() => setSubject(undefined)}>All subjects</OptionButton>
        {subjectStats.map((stats) => (
          <OptionButton key={stats.subject} selected={stats.subject === subject} onClick={() => setSubject(stats.subject)}>
            {stats.subject}
          </OptionButton>
        ))}
      </div>
      <dl aria-live="polite" className="card flex flex-wrap">
        <Figure label="Study time, last 4 weeks" value={formatMinutes(sum(weeks.map((week) => week.value)))} />
        <Figure label="Mock tests taken" value={marks.length} />
        <Figure label="Average mark" value={averageMark(marks)} />
      </dl>
      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="weekly-hours" className="card min-w-0 space-y-5 p-6">
          <h2 id="weekly-hours" className="text-heading">Hours each week</h2>
          <BarChart
            bars={weeks}
            description={`Study time each week. ${weeks.map((week) => `${week.label}: ${week.valueLabel}`).join('. ')}.`}
          />
        </section>
        <WeakTopics shown={shown} />
      </div>
      <section aria-labelledby="by-subject" className="space-y-3.5">
        <h2 id="by-subject" className="text-heading">{subject ? 'This subject' : 'Every subject'}</h2>
        <div className="card">{shown.map((stats) => <SubjectRow key={stats.subject} stats={stats} />)}</div>
      </section>
    </Page>
  );
}
