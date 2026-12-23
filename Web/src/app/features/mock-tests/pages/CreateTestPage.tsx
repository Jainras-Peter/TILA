import { useState } from 'react';
import { paths } from '../../../core/paths';
import { Page } from '../../../layout/page/Page';
import { ButtonLink } from '../../../shared/components/button/Button';
import { ChoiceRow, OptionGroup } from '../../../shared/components/form/Choice';
import { SelectField, TextField } from '../../../shared/components/form/Field';
import { PageHeader } from '../../../shared/components/page-header/PageHeader';
import { SampleNote } from '../../../shared/components/sample-note/SampleNote';
import { sampleSubjectNames } from '../../../shared/subjects';
import { testTopics } from '../mock-test-data';

const questionCounts = [10, 20, 30];
const timeLimits = [15, 30, 45];

export function CreateTestPage() {
  const [topics, setTopics] = useState(testTopics.slice(0, 3).map((topic) => topic.name));
  const [count, setCount] = useState(20);
  const [minutes, setMinutes] = useState(30);

  function toggleTopic(name: string) {
    setTopics(topics.includes(name) ? topics.filter((item) => item !== name) : [...topics, name]);
  }

  return (
    <Page>
      <PageHeader title="Create a mock test" />
      <div className="flex flex-col gap-12 lg:flex-row lg:items-start">
        <form className="min-w-0 flex-1 space-y-7" onSubmit={(event) => event.preventDefault()}>
          <SelectField label="Notebook" options={sampleSubjectNames} />
          <fieldset>
            <legend className="field-label">Topics Tila found in this notebook</legend>
            <div className="card">
              {testTopics.map((topic) => (
                <ChoiceRow
                  key={topic.name}
                  title={topic.name}
                  trailing={<span className="text-label text-muted">{topic.source}</span>}
                  checked={topics.includes(topic.name)}
                  onChange={() => toggleTopic(topic.name)}
                />
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-x-12 gap-y-7">
            <OptionGroup label="Questions" options={questionCounts} value={count} onChange={setCount} />
            <OptionGroup label="Time limit" options={timeLimits} value={minutes} onChange={setMinutes} format={(value) => `${value} min`} />
          </div>
          <div className="grid gap-[18px] sm:grid-cols-3">
            <TextField label="Date" type="date" defaultValue="2026-12-24" />
            <TextField label="Start time" type="time" defaultValue="16:00" />
            <SelectField label="Add to a study path" options={['Mechanics path', 'Not part of a path']} />
          </div>
        </form>
        <aside aria-label="Your test" className="card w-full space-y-[18px] p-[26px] lg:w-[340px] lg:shrink-0">
          <h2 className="text-heading">Your test</h2>
          <p className="flex items-baseline gap-2.5">
            <span className="text-figure font-semibold">{count}</span>
            <strong>questions in {minutes} minutes</strong>
          </p>
          <p aria-live="polite" className="text-muted">
            {topics.length ? `Covers ${topics.join(', ')}.` : 'Choose at least one topic.'}
          </p>
          {topics.length > 0 && <ButtonLink to={paths.mockTests} className="w-full">Create test</ButtonLink>}
          <SampleNote />
          <p className="border-t pt-4 text-caption text-muted">
            Prefer to describe it? Ask for a test in a notebook chat, or use Ask Tila on the Mock tests page.
          </p>
        </aside>
      </div>
    </Page>
  );
}
