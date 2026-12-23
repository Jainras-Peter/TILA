import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowUp } from 'lucide-react';
import { Avatar } from '../avatar/Avatar';
import { Button } from '../button/Button';

export function QuestionBubble({ children }: { children: ReactNode }) {
  return (
    <p className="ml-auto w-fit max-w-[85%] break-words rounded-2xl rounded-br bg-fill px-4 py-2.5 font-medium">
      {children}
    </p>
  );
}

export function TutorByline({ name, skill }: { name: string; skill: string }) {
  return (
    <p className="flex flex-wrap items-center gap-2.5 text-label text-muted">
      <Avatar name={name} size="sm" />
      <span><strong className="text-ink">{name}</strong> used {skill}</span>
    </p>
  );
}

export function CitationMark({ children }: { children: ReactNode }) {
  return (
    <span className="mx-0.5 inline-flex min-w-5 justify-center rounded bg-accent-soft px-1.5 text-caption font-semibold text-accent">
      {children}
    </span>
  );
}

export function SourceNote({ number, quote, source }: { number: number; quote: string; source: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-card border px-4 py-3.5 text-label">
      <CitationMark>{number}</CitationMark>
      <p>“{quote}”<strong className="mt-0.5 block">{source}</strong></p>
    </div>
  );
}

/** One-line question box for the side panels. */
export function QuestionForm({ label, placeholder, onAsk }: {
  label: string;
  placeholder: string;
  onAsk: (question: string) => void;
}) {
  const [question, setQuestion] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!question.trim()) return;
    onAsk(question.trim());
    setQuestion('');
  }

  return (
    <form className="flex gap-2" onSubmit={submit}>
      <input
        aria-label={label}
        placeholder={placeholder}
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        className="field min-w-0 flex-1"
      />
      <Button type="submit" iconOnly aria-label="Send"><ArrowUp size={20} /></Button>
    </form>
  );
}
