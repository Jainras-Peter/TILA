import { useState } from 'react';
import { QuestionBubble, QuestionForm } from '../../../shared/components/chat/Chat';
import { ChipList } from '../../../shared/components/chip/Chip';
import type { SampleSubject } from '../../../shared/subjects';
import { tryOutExamples } from '../tutor-data';

/** Give it a key per subject, so a new subject starts with its own example. */
export function TryAgent({ subject, skillNames }: { subject: SampleSubject; skillNames: string[] }) {
  const [question, setQuestion] = useState('');
  const example = question
    ? { question, answer: 'This agent can’t answer new questions yet.' }
    : tryOutExamples[subject];

  return (
    <section aria-labelledby="try-agent" className="card w-full lg:w-[350px] lg:shrink-0">
      <h2 id="try-agent" className="border-b px-5 py-4 text-heading">Try it before you save</h2>
      <div className="space-y-4 p-5">
        {example && (
          <div aria-live="polite" className="space-y-4">
            <QuestionBubble>{example.question}</QuestionBubble>
            <p>{example.answer}</p>
            {'source' in example && <p className="text-caption font-semibold text-muted">{example.source}</p>}
          </div>
        )}
        <div className="space-y-2.5 border-t pt-4">
          <h3 className="text-caption">Skills it can use</h3>
          {skillNames.length ? <ChipList items={skillNames} /> : <p className="text-label text-muted">None yet</p>}
        </div>
        <QuestionForm label="Test question" placeholder="Ask it something" onAsk={setQuestion} />
      </div>
    </section>
  );
}
