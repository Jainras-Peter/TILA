import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from '../button/Button';
import { QuestionBubble, QuestionForm } from '../chat/Chat';

export interface SampleAnswer {
  question: string;
  answer: readonly string[];
  /** Extra content under the answer, such as something to add. */
  extra?: ReactNode;
}

const notConnected = 'Tila can’t answer new questions yet. Try one of the sample questions below.';

export function AskButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <Button variant="secondary" aria-expanded={open} onClick={onClick} className="pl-2 pr-3.5">
      <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-control bg-ink text-caption text-surface">T</span>
      Ask Tila
    </Button>
  );
}

export function AskPanel({ samples, onClose }: { samples: readonly SampleAnswer[]; onClose: () => void }) {
  const [current, setCurrent] = useState(samples[0]);
  // Read the live sample again so its extra content keeps up with the page.
  const shown = samples.find((sample) => sample.question === current.question) ?? current;

  return (
    <aside aria-label="Ask Tila" className="flex w-full flex-col border-t bg-surface xl:w-[380px] xl:shrink-0 xl:border-l xl:border-t-0">
      <div className="flex items-center justify-between border-b py-3 pl-6 pr-3">
        <h2 className="text-heading">Ask Tila</h2>
        <Button variant="quiet" iconOnly aria-label="Close Ask Tila" onClick={onClose}><X size={20} /></Button>
      </div>
      <div aria-live="polite" className="space-y-4 p-6">
        <QuestionBubble>{shown.question}</QuestionBubble>
        {shown.answer.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {shown.extra}
      </div>
      <div className="mt-auto space-y-2 border-t p-6">
        {samples.filter((sample) => sample.question !== shown.question).map((sample) => (
          <button
            key={sample.question}
            type="button"
            className="option block min-h-11 w-full px-3.5 py-2.5 text-label font-medium"
            onClick={() => setCurrent(sample)}
          >
            {sample.question}
          </button>
        ))}
        <div className="pt-2">
          <QuestionForm
            label="Ask Tila a question"
            placeholder="Ask about your progress"
            onAsk={(question) => setCurrent({ question, answer: [notConnected] })}
          />
        </div>
      </div>
    </aside>
  );
}
