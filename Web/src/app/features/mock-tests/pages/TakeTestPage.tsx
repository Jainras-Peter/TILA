import { useEffect, useState } from 'react';
import { Clock, Flag } from 'lucide-react';
import { paths } from '../../../core/paths';
import { Button, ButtonLink } from '../../../shared/components/button/Button';
import { OptionButton } from '../../../shared/components/form/Choice';
import { SubjectMark } from '../../../shared/components/subject-mark/SubjectMark';
import { sampleSubjects } from '../../../shared/subjects';
import { cx } from '../../../shared/utils/cx';
import { forcesTest } from '../mock-test-data';

const { questions } = forcesTest;

export function TakeTestPage() {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<number[]>([]);
  const [minutesLeft, setMinutesLeft] = useState(forcesTest.minutes);
  const [handedIn, setHandedIn] = useState(false);
  const finished = handedIn || minutesLeft === 0;
  const question = questions[current];
  const isMarked = marked.includes(current);

  useEffect(() => {
    if (finished) return undefined;
    const timer = window.setInterval(() => setMinutesLeft((left) => left - 1), 60_000);
    return () => window.clearInterval(timer);
  }, [finished]);

  function handIn() {
    const missing = questions.length - Object.keys(answers).length;
    if (missing && !window.confirm(`${missing} of ${questions.length} questions have no answer. Hand in anyway?`)) return;
    setHandedIn(true);
  }

  if (finished) {
    const correct = questions.filter((item, index) => answers[index] === item.answer).length;
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-5">
        <h1 className="text-title">{handedIn ? 'Test handed in' : 'Time’s up'}</h1>
        <p className="flex items-baseline gap-3">
          <span className="text-figure font-semibold">{Math.round((correct / questions.length) * 100)}%</span>
          <strong>{correct} of {questions.length}</strong>
        </p>
        <p className="text-muted">This is a sample test, so the result isn’t saved.</p>
        <ButtonLink to={paths.mockTests} className="self-start">Back to mock tests</ButtonLink>
      </main>
    );
  }

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b px-5 py-3.5 md:px-7">
        <h1 className="flex items-center gap-3 text-subtitle">
          <SubjectMark color={sampleSubjects[forcesTest.subject]} />
          {forcesTest.name}
        </h1>
        <div className="flex items-center gap-[18px]">
          <span className="inline-flex items-center gap-2 font-semibold"><Clock size={18} />{minutesLeft} min left</span>
          <Button variant="secondary" onClick={handIn}>Hand in</Button>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1160px] flex-col gap-x-14 gap-y-8 px-5 py-8 md:py-12 lg:flex-row">
        <main className="min-w-0 flex-1 space-y-7">
          <div aria-live="polite" className="space-y-3">
            <p className="font-semibold text-muted">Question {current + 1} of {questions.length}</p>
            <h2 className="text-subtitle">{question.text}</h2>
          </div>
          <div className="space-y-2.5">
            {question.options.map((option, index) => (
              <OptionButton
                key={option}
                selected={answers[current] === index}
                onClick={() => setAnswers({ ...answers, [current]: index })}
                className="min-h-[60px] w-full py-3"
              >
                <span aria-hidden="true" className="w-6 text-heading">{'ABCD'[index]}</span>
                <span className="text-body font-medium">{option}</span>
              </OptionButton>
            ))}
          </div>
          <div className="flex flex-wrap justify-between gap-3">
            <Button variant="secondary" disabled={current === 0} onClick={() => setCurrent(current - 1)}>Previous</Button>
            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="secondary"
                aria-pressed={isMarked}
                onClick={() => setMarked(isMarked ? marked.filter((item) => item !== current) : [...marked, current])}
              >
                <Flag size={18} />{isMarked ? 'Marked for later' : 'Come back to this'}
              </Button>
              {current < questions.length - 1
                ? <Button onClick={() => setCurrent(current + 1)}>Next question</Button>
                : <Button onClick={handIn}>Hand in</Button>}
            </div>
          </div>
        </main>
        <aside aria-labelledby="all-questions" className="space-y-3.5 lg:w-[260px] lg:shrink-0">
          <h2 id="all-questions" className="text-heading">All questions</h2>
          <div className="grid grid-cols-5 gap-1.5">
            {questions.map((item, index) => {
              const answered = index in answers;
              const isLater = marked.includes(index);
              return (
                <button
                  key={item.text}
                  type="button"
                  aria-label={`Question ${index + 1}${answered ? ', answered' : ''}${isLater ? ', marked for later' : ''}`}
                  aria-current={index === current ? 'step' : undefined}
                  onClick={() => setCurrent(index)}
                  className={cx(
                    'relative min-h-11 rounded-field border text-label font-semibold',
                    answered ? 'border-accent bg-accent text-surface' : 'border-line-strong',
                    index === current && 'ring-2 ring-accent ring-offset-1',
                  )}
                >
                  {index + 1}
                  {isLater && <Flag size={11} className="absolute right-1 top-1" />}
                </button>
              );
            })}
          </div>
          <p className="text-caption text-muted">
            Filled means answered. The blue outline is where you are. You see your marks after you hand in.
          </p>
        </aside>
      </div>
    </>
  );
}
