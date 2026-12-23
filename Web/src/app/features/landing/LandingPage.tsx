import type { ReactNode } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { paths } from '../../core/paths';
import { landingSections, Navbar } from '../../layout/navbar/Navbar';
import { ButtonLink } from '../../shared/components/button/Button';
import { TopicScore } from '../../shared/components/progress-bar/ProgressBar';
import { StageList } from '../../shared/components/stage/Stage';
import { Wordmark } from '../../shared/components/wordmark/Wordmark';
import { HeroPreview } from './components/HeroPreview';
import { TutorExamples } from './components/TutorExamples';
import { TutorRoles } from './components/TutorRoles';
import { pathStages, weakTopics } from './landing-data';

function PracticeTile({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <article className="flex min-w-0 flex-col gap-8 rounded-2xl bg-paper p-6 md:p-10">
      <div className="space-y-2.5">
        <h3 className="text-subtitle">{title}</h3>
        <p className="text-muted">{description}</p>
      </div>
      <div className="mt-auto">{children}</div>
    </article>
  );
}

export function LandingPage() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />

      <main id="main" tabIndex={-1} className="outline-none">
        <section className="public-container pt-10 md:pt-20">
          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end lg:gap-14">
            <h1 className="max-w-[700px] text-display">Study with AI tutors that read your notes</h1>
            <div className="max-w-[420px] space-y-5">
              <p className="text-lead text-muted">
                Add your lectures and readings. Ask when you’re stuck, get a hint before the answer, and test
                yourself on what you’ve learned.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <ButtonLink to={paths.register}>Create your account</ButtonLink>
                <ButtonLink to="#how" variant="secondary">See how it helps</ButtonLink>
              </div>
            </div>
          </div>
          <div className="mt-9 md:mt-16"><HeroPreview /></div>
        </section>

        <section id="how" className="public-container public-section">
          <h2 className="mb-11 max-w-[18ch] text-section">Help that fits where you’re stuck</h2>
          <TutorRoles />
        </section>

        <section id="practice" className="public-container public-section">
          <h2 className="mb-11 max-w-[18ch] text-section">From your first lecture to the exam</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <PracticeTile
              title="Follow a study path"
              description="Turn a notebook into stages. Pass the mock test to open the next one."
            >
              <StageList stages={pathStages} />
            </PracticeTile>
            <PracticeTile
              title="See what to go over"
              description="Every mock test shows the topics that cost you marks. Make the next test on those."
            >
              {weakTopics.map((score) => <TopicScore key={score.topic} {...score} />)}
              <div className="card mt-3 flex items-center gap-3.5 p-4">
                <ClipboardCheck size={24} />
                <p>
                  <strong className="block">A test on your weakest topics</strong>
                  <span className="text-label text-muted">15 questions, 20 minutes</span>
                </p>
              </div>
            </PracticeTile>
          </div>
        </section>

        <section id="tutors" className="public-container public-section">
          <TutorExamples />
        </section>

        <section className="public-container public-section">
          <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-7 rounded-panel bg-ink p-8 text-surface md:p-16">
            <div className="space-y-3">
              <h2 className="text-section">Open your first notebook</h2>
              <p className="text-lead text-line-strong">Bring PDFs, text files, or photos of handwritten pages.</p>
            </div>
            <ButtonLink to={paths.register} variant="secondary">Create your account</ButtonLink>
          </div>
        </section>
      </main>

      <footer className="public-container flex flex-wrap items-center justify-between gap-x-7 gap-y-2 py-10">
        <Wordmark />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7">
          {[...landingSections, { label: 'Log in', to: paths.login }].map(({ label, to }) => (
            <Link key={to} to={to} className="inline-flex min-h-11 items-center font-medium hover:text-accent">{label}</Link>
          ))}
        </nav>
      </footer>
    </>
  );
}
