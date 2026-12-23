import type { ReactNode } from 'react';
import { Check, Circle } from 'lucide-react';
import { CitationMark, QuestionBubble } from '../../../shared/components/chat/Chat';
import { cx } from '../../../shared/utils/cx';

const exampleRow = 'flex items-center gap-3 rounded-control border bg-surface px-3.5 py-2.5 text-label font-medium';

function StepRow({ children, done }: { children: ReactNode; done?: boolean }) {
  return (
    <span className={cx(exampleRow, !done && 'border-accent')}>
      {done ? (
        <span className="flex size-[22px] items-center justify-center rounded-full bg-accent text-surface"><Check size={13} /></span>
      ) : <Circle size={22} className="text-accent" />}
      {children}
    </span>
  );
}

function AnswerRow({ letter, children, correct }: { letter: string; children: ReactNode; correct?: boolean }) {
  return (
    <span className={cx(exampleRow, correct && 'border-accent bg-accent-soft')}>
      <span className="text-muted">{letter}</span>
      <span className="flex-1">{children}</span>
      {correct && <Check size={16} />}
    </span>
  );
}

const roles = [
  {
    title: 'Explain confusing concepts',
    description: 'Ask about a lecture or a reading. The tutor breaks the idea into smaller steps and shows the page behind it.',
    example: (
      <>
        <QuestionBubble>What is net force?</QuestionBubble>
        <span className="rounded-control border bg-surface px-4 py-3.5 text-label">
          All the forces on an object added together, with their directions. <CitationMark>1</CitationMark>
          <strong className="block text-caption">Chapter 2 notes.pdf, page 3</strong>
        </span>
      </>
    ),
  },
  {
    title: 'Guide you through problems',
    description: 'Ask for a hint before the answer. Work one step at a time, so you can solve the next problem on your own.',
    example: (
      <>
        <StepRow done>Draw the box</StepRow>
        <StepRow done>Mark every force on it</StepRow>
        <StepRow>Your turn. What pushes back?</StepRow>
      </>
    ),
  },
  {
    title: 'Check what you remember',
    description: 'Practise with questions drawn from your own notes, then see which topics to go over.',
    example: (
      <>
        <strong>Same force, twice the mass. The acceleration…</strong>
        <AnswerRow letter="A">doubles</AnswerRow>
        <AnswerRow letter="B" correct>halves</AnswerRow>
        <AnswerRow letter="C">stays the same</AnswerRow>
      </>
    ),
  },
];

export function TutorRoles() {
  return (
    <ul className="grid gap-x-6 gap-y-10 md:grid-cols-3">
      {roles.map((role) => (
        <li key={role.title} className="min-w-0">
          <div aria-hidden="true" className="flex h-[268px] flex-col justify-center gap-3 rounded-xl bg-paper p-5">
            {role.example}
          </div>
          <h3 className="mt-5 text-heading">{role.title}</h3>
          <p className="mt-2 text-muted">{role.description}</p>
        </li>
      ))}
    </ul>
  );
}
