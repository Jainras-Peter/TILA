import { useState } from 'react';
import { Plus } from 'lucide-react';
import { paths } from '../../../core/paths';
import { Page } from '../../../layout/page/Page';
import { AskButton, AskPanel, type SampleAnswer } from '../../../shared/components/ask-panel/AskPanel';
import { Button, ButtonLink } from '../../../shared/components/button/Button';
import { PageHeader } from '../../../shared/components/page-header/PageHeader';
import { SubjectMark } from '../../../shared/components/subject-mark/SubjectMark';
import { sampleSubjects } from '../../../shared/subjects';
import { ResultsTable } from '../components/ResultsTable';
import { suggestedTest, testAnswers, testResults, upcomingTests, type UpcomingTest } from '../mock-test-data';

const average = Math.round(
  (testResults.reduce((sum, result) => sum + result.correct / result.total, 0) / testResults.length) * 100,
);

function UpcomingCard({ test }: { test: UpcomingTest }) {
  return (
    <article className="card flex flex-col gap-3.5 p-[22px]">
      <div className="flex items-baseline justify-between gap-3 text-label">
        <strong>{test.when}</strong>
        <span className="inline-flex items-center gap-2 text-muted"><SubjectMark color={sampleSubjects[test.subject]} />{test.subject}</span>
      </div>
      <h3 className="text-heading">{test.name}</h3>
      <p className="text-label text-muted">{test.detail}<br />{test.origin}</p>
      <div className="mt-auto flex flex-wrap gap-2">
        <ButtonLink to={paths.takeTest} aria-label={`Start ${test.name} now`}>Start now</ButtonLink>
        <ButtonLink to={paths.newMockTest} variant="secondary" aria-label={`Change ${test.name}`}>Change</ButtonLink>
      </div>
    </article>
  );
}

export function MockTestsPage() {
  const [asking, setAsking] = useState(false);
  const [added, setAdded] = useState(false);
  const upcoming = added ? [suggestedTest, ...upcomingTests] : upcomingTests;

  const samples: SampleAnswer[] = [
    {
      ...testAnswers.weakest,
      extra: (
        <div className="card flex flex-col gap-3 p-[18px]">
          <strong>{suggestedTest.name}</strong>
          <span className="text-label text-muted">
            {suggestedTest.subject}. {suggestedTest.detail}. Today, whenever you like.
          </span>
          <Button disabled={added} onClick={() => setAdded(true)}>
            {added ? 'Added to Upcoming' : 'Add to my tests'}
          </Button>
        </div>
      ),
    },
    ...testAnswers.others,
  ];

  return (
    <Page panel={asking && <AskPanel samples={samples} onClose={() => setAsking(false)} />}>
      <PageHeader title="Mock tests">
        <AskButton open={asking} onClick={() => setAsking(!asking)} />
        <ButtonLink to={paths.newMockTest}><Plus size={18} />Create test</ButtonLink>
      </PageHeader>
      <section aria-labelledby="upcoming" className="space-y-3.5">
        <h2 id="upcoming" className="text-heading">Upcoming</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {upcoming.map((test) => <UpcomingCard key={test.name} test={test} />)}
        </div>
      </section>
      <section aria-labelledby="results" className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="results" className="text-heading">Results</h2>
          <p><strong>{average}%</strong> <span className="text-muted">average over {testResults.length} tests</span></p>
        </div>
        <ResultsTable />
      </section>
    </Page>
  );
}
