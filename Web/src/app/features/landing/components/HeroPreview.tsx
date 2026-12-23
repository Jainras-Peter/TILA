import { Check, ClipboardCheck, Layers, ListChecks, Network, Route, TextAlignStart } from 'lucide-react';
import { Avatar } from '../../../shared/components/avatar/Avatar';
import { CitationMark, QuestionBubble, SourceNote, TutorByline } from '../../../shared/components/chat/Chat';
import { SubjectMark } from '../../../shared/components/subject-mark/SubjectMark';
import { previewFiles } from '../landing-data';

const tools = [
  { label: 'Mock test', icon: ClipboardCheck },
  { label: 'Study path', icon: Route },
  { label: 'Summary', icon: TextAlignStart },
  { label: 'Flashcards', icon: Layers },
  { label: 'Quick quiz', icon: ListChecks },
  { label: 'Mind map', icon: Network },
];

const description = 'A Physics notebook in Tila. A student asks why doubling the force doubles the acceleration. '
  + 'The tutor explains it and points to the page in their lecture notes.';

/** A picture of a notebook, built from the real interface. */
export function HeroPreview() {
  return (
    <div role="img" aria-label={description} className="overflow-hidden rounded-panel bg-accent px-3 pt-5 sm:px-10 sm:pt-10 lg:px-16 lg:pt-16">
      <div aria-hidden="true" className="rounded-t-2xl bg-surface p-2.5 pb-0 shadow-window">
        <div className="flex items-center justify-between gap-3 px-2 pb-3 pt-1">
          <span className="flex items-center gap-2.5 text-heading font-semibold"><SubjectMark color="teal" />Physics</span>
          <span className="flex min-h-10 items-center gap-2 rounded-control border pl-1.5 pr-3 text-label font-semibold">
            <Avatar name="Problem coach" size="sm" />Problem coach
          </span>
        </div>
        <div className="flex gap-2.5">
          <div className="hidden w-52 shrink-0 rounded-t-card border border-b-0 bg-paper p-4 lg:block">
            <strong>Files</strong>
            {previewFiles.map((file) => (
              <div key={file.name} className="mt-3 flex items-start gap-2.5 border-t pt-3 text-caption">
                <span className="flex size-[18px] shrink-0 items-center justify-center rounded bg-accent text-surface"><Check size={13} /></span>
                <span><strong className="block">{file.name}</strong><span className="text-muted">{file.detail}</span></span>
              </div>
            ))}
          </div>
          <div className="min-w-0 flex-1 space-y-4 px-3 pb-10 pt-4 sm:px-8 lg:pb-24">
            <QuestionBubble>Why does doubling the force double the acceleration?</QuestionBubble>
            <TutorByline name="Problem coach" skill="Step by step" />
            <p>
              Acceleration is the net force divided by the mass. <CitationMark>1</CitationMark> Keep the mass the
              same and swap F for 2F. You get 2F / m, exactly twice the acceleration you had before.
            </p>
            <SourceNote number={1} quote="The acceleration of a body is its net force divided by its mass." source="Lecture 4, Forces.pdf, page 12" />
            <p><strong>Your turn.</strong> What happens if you double the mass and keep the force the same?</p>
          </div>
          <div className="hidden w-60 shrink-0 rounded-t-card border border-b-0 bg-paper p-4 lg:block">
            <strong>Create</strong>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {tools.map(({ label, icon: Icon }) => (
                <span key={label} className="flex min-h-[72px] flex-col justify-between rounded-control border bg-surface p-3 text-caption font-semibold">
                  <Icon size={18} />{label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
