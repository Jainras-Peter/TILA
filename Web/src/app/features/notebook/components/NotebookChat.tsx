import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowUp, ClipboardCheck } from 'lucide-react';
import { paths } from '../../../core/paths';
import { Button, ButtonLink } from '../../../shared/components/button/Button';
import {
  CitationMark, QuestionBubble, SourceNote, TutorByline,
} from '../../../shared/components/chat/Chat';
import { plural } from '../../../shared/utils/format';
import type { Tutor } from '../../tutor/tutor-data';

interface Message {
  question: string;
  tutorName: string;
}

const starters = ['Show me how a notebook works', 'Teach me the basics first', 'Make me a mock test'];

function TestReply() {
  return (
    <>
      <p>It’s ready. I took 12 questions from Lecture 4 and 8 from your problem set, and leaned towards free-body diagrams.</p>
      <div className="card max-w-[520px]">
        <div className="flex items-center gap-3.5 px-5 pb-4 pt-[18px]">
          <ClipboardCheck size={28} />
          <p>
            <strong className="block">Forces mock test</strong>
            <span className="text-label text-muted">20 questions, 30 minutes. Tomorrow at 16:00.</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2 px-5 pb-[18px]">
          <ButtonLink to={paths.mockTests}>See it in Mock tests</ButtonLink>
          <ButtonLink to={paths.newMockTest} variant="secondary">Change it</ButtonLink>
        </div>
      </div>
    </>
  );
}

function ExplanationReply() {
  return (
    <>
      <p>Acceleration is the net force divided by the mass. <CitationMark>1</CitationMark></p>
      <p className="text-title font-semibold">a = F / m</p>
      <p>Keep the mass the same and swap F for 2F. You get 2F / m, exactly twice the acceleration you had before.</p>
      <SourceNote number={1} quote="The acceleration of a body is its net force divided by its mass." source="Lecture 4, Forces.pdf, page 12" />
    </>
  );
}

function SampleReply({ message }: { message: Message }) {
  const wantsTest = /\btest\b/i.test(message.question);
  return (
    <article className="space-y-5">
      <QuestionBubble>{message.question}</QuestionBubble>
      <TutorByline name={message.tutorName} skill={wantsTest ? 'Build a mock test' : 'Step by step'} />
      {wantsTest ? <TestReply /> : <ExplanationReply />}
      <p className="text-caption text-muted">Sample answer. Tila can’t answer from your own files yet.</p>
    </article>
  );
}

export function NotebookChat({ title, tutor, skills, fileCount }: {
  title: string;
  tutor: Tutor;
  skills: readonly string[];
  fileCount: number;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  function ask(question: string) {
    if (!question.trim()) return;
    setMessages([...messages, { question: question.trim(), tutorName: tutor.name }]);
    setDraft('');
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  function sendOnEnter(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    ask(draft);
  }

  return (
    <>
      <div aria-live="polite" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-6 md:px-11">
        {messages.length ? (
          <div className="space-y-8">
            {messages.map((message, index) => <SampleReply key={index} message={message} />)}
            <div ref={end} />
          </div>
        ) : (
          <div className="my-auto max-w-[560px] space-y-4">
            <h2 className="text-title">What are you learning in {title}?</h2>
            <p className="text-lead text-muted">
              Add your notes and ask about them here. Every answer will show the page it came from.
            </p>
          </div>
        )}
      </div>
      <div className="space-y-3 px-3 pb-2 md:px-11">
        <div className="flex flex-wrap gap-2">
          {(messages.length ? skills : starters).map((suggestion) => (
            <Button key={suggestion} variant="secondary" className="px-4 font-medium" onClick={() => ask(suggestion)}>
              {suggestion}
            </Button>
          ))}
        </div>
        <form
          onSubmit={submit}
          className="flex items-center gap-3 rounded-xl border border-field bg-surface py-2.5 pl-[18px] pr-2.5 shadow-composer focus-within:border-accent"
        >
          <textarea
            aria-label="Message"
            rows={1}
            placeholder="Ask about your notes"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={sendOnEnter}
            className="min-w-0 flex-1 resize-none bg-transparent py-2 outline-none placeholder:text-muted"
          />
          <span className="whitespace-nowrap text-caption text-muted">{plural(fileCount, 'file')}</span>
          <Button type="submit" iconOnly aria-label="Send"><ArrowUp size={20} /></Button>
        </form>
        <p className="text-center text-caption text-muted">Tila can get things wrong. Check the page it points to.</p>
      </div>
    </>
  );
}
