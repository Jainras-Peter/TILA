import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { paths } from '../../../core/paths';
import { Page } from '../../../layout/page/Page';
import { Button, ButtonLink } from '../../../shared/components/button/Button';
import { TopicScore } from '../../../shared/components/progress-bar/ProgressBar';
import { SubjectMark } from '../../../shared/components/subject-mark/SubjectMark';
import { sampleSubjects } from '../../../shared/subjects';
import { cx } from '../../../shared/utils/cx';
import { reviewedTest, type MissedQuestion } from '../mock-test-data';

const correct = reviewedTest.topics.reduce((sum, topic) => sum + topic.value, 0);
const total = reviewedTest.topics.reduce((sum, topic) => sum + topic.max, 0);

function AnswerList({ question }: { question: MissedQuestion }) {
  return (
    <ul className="space-y-2">
      {question.options.map((option, index) => (
        <li
          key={option}
          className={cx(
            'flex min-h-[52px] items-center gap-3.5 rounded-control border px-4 py-2.5',
            index === question.answer && 'border-accent bg-accent-soft',
            index === question.picked && 'border-danger bg-danger-soft',
          )}
        >
          <span aria-hidden="true" className="font-semibold">{'ABCD'[index]}</span>
          <span className="flex-1">{option}</span>
          {index === question.answer && <strong className="text-label">Correct answer</strong>}
          {index === question.picked && <strong className="text-label">Your answer</strong>}
        </li>
      ))}
    </ul>
  );
}

export function TestResultPage() {
  const [index, setIndex] = useState(0);
  const question = reviewedTest.missed[index];

  return (
    <Page>
      <header>
        <Link to={paths.mockTests} className="text-action">All mock tests</Link>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="space-y-2">
            <h1 className="text-title">{reviewedTest.name}</h1>
            <p className="flex items-center gap-2.5 text-muted">
              <SubjectMark color={sampleSubjects[reviewedTest.subject]} />{reviewedTest.detail}
            </p>
          </div>
          <p className="flex items-baseline gap-3">
            <span className="text-figure font-semibold">{Math.round((correct / total) * 100)}%</span>
            <strong>{correct} of {total}</strong>
          </p>
        </div>
      </header>
      <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
        <section aria-labelledby="topic-marks" className="space-y-3.5 lg:w-[300px] lg:shrink-0">
          <h2 id="topic-marks" className="text-heading">Marks by topic</h2>
          <div>{reviewedTest.topics.map((topic) => <TopicScore key={topic.topic} {...topic} />)}</div>
          <ButtonLink to={paths.notebooks} className="w-full">Practise leaving groups</ButtonLink>
          <ButtonLink to={paths.newMockTest} variant="secondary" className="w-full">Take it again</ButtonLink>
        </section>
        <section aria-labelledby="missed" className="min-w-0 flex-1 space-y-3.5">
          <h2 id="missed" className="text-heading">Questions you missed</h2>
          <article className="card space-y-[18px] p-6">
            <div aria-live="polite" className="space-y-[18px]">
              <p className="text-label font-semibold text-muted">Question {question.number}. {question.topic}</p>
              <h3 className="text-heading">{question.text}</h3>
              <AnswerList question={question} />
              <p className="max-w-[62ch]">{question.explanation}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-label font-semibold text-muted">{question.source}</p>
              <div className="flex items-center gap-3 text-label">
                <Button
                  variant="secondary"
                  iconOnly
                  aria-label="Previous missed question"
                  disabled={index === 0}
                  onClick={() => setIndex(index - 1)}
                >
                  <ChevronLeft size={18} />
                </Button>
                {index + 1} of {reviewedTest.missed.length}
                <Button
                  variant="secondary"
                  iconOnly
                  aria-label="Next missed question"
                  disabled={index === reviewedTest.missed.length - 1}
                  onClick={() => setIndex(index + 1)}
                >
                  <ChevronRight size={18} />
                </Button>
              </div>
            </div>
          </article>
        </section>
      </div>
    </Page>
  );
}
