import { useState } from 'react';
import { Avatar } from '../../../shared/components/avatar/Avatar';
import { QuestionBubble } from '../../../shared/components/chat/Chat';
import { ChipList } from '../../../shared/components/chip/Chip';
import { OptionButton } from '../../../shared/components/form/Choice';
import { SubjectMark } from '../../../shared/components/subject-mark/SubjectMark';
import { sampleSubjects } from '../../../shared/subjects';
import { tutorExamples } from '../landing-data';

export function TutorExamples() {
  const [example, setExample] = useState(tutorExamples[1]);

  return (
    <div className="grid items-center gap-x-24 gap-y-11 lg:grid-cols-2">
      <div className="space-y-5">
        <h2 className="text-section">Make a tutor for each subject</h2>
        <p className="max-w-[46ch] text-lead text-muted">
          Start with the tutors that come with Tila, or build one. Choose its subject, give it skills, and tell it
          how you like to learn.
        </p>
        <div role="group" aria-label="Choose a subject" className="flex flex-wrap gap-2 pt-2">
          {tutorExamples.map((item) => (
            <OptionButton key={item.subject} selected={item === example} onClick={() => setExample(item)}>
              <SubjectMark color={sampleSubjects[item.subject]} />
              {item.subject}
            </OptionButton>
          ))}
        </div>
      </div>
      <div aria-live="polite" className="card min-h-[400px] space-y-5 p-5 sm:p-8">
        <div className="flex items-center gap-3.5">
          <Avatar name={example.tutor} size="lg" />
          <div>
            <h3 className="text-heading">{example.tutor}</h3>
            <p className="text-label text-muted">Reads your {example.subject} notebook</p>
          </div>
        </div>
        <ChipList items={example.skills} />
        <div className="space-y-4 border-t pt-5">
          <QuestionBubble>{example.question}</QuestionBubble>
          <p>{example.answer}</p>
          <p className="text-caption font-semibold text-muted">{example.source}</p>
        </div>
      </div>
    </div>
  );
}
