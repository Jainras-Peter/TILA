import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Flag, X } from 'lucide-react';
import { paths } from '../../../core/paths';
import { Page } from '../../../layout/page/Page';
import { Button, ButtonLink } from '../../../shared/components/button/Button';
import { SelectField, TextField } from '../../../shared/components/form/Field';
import { PageHeader } from '../../../shared/components/page-header/PageHeader';
import { SampleNote } from '../../../shared/components/sample-note/SampleNote';
import { sampleSubjectNames } from '../../../shared/subjects';
import { cx } from '../../../shared/utils/cx';
import { suggestedStages, type DraftStage } from '../study-path-data';

export function CreatePathPage() {
  const [stages, setStages] = useState(suggestedStages);

  function add(stage: Omit<DraftStage, 'id'>) {
    setStages([...stages, { id: crypto.randomUUID(), ...stage }]);
  }

  function move(from: number, to: number) {
    const next = [...stages];
    next.splice(to, 0, ...next.splice(from, 1));
    setStages(next);
  }

  return (
    <Page>
      <PageHeader title="Build a study path" />
      <div className="flex flex-col gap-12 lg:flex-row lg:items-start">
        <form className="space-y-6 lg:w-[320px] lg:shrink-0" onSubmit={(event) => event.preventDefault()}>
          <SelectField label="Notebook" options={sampleSubjectNames} />
          <TextField label="Path name" defaultValue="Mechanics" />
          <TextField label="Finish by" type="date" defaultValue="2027-01-15" />
          <SelectField label="Mark needed to pass a test" options={['50%', '60%', '70%', '80%']} defaultValue="60%" />
          <p className="text-caption text-muted">
            Each stage opens when you finish the one before it. A test has to be passed before you can move on.
          </p>
        </form>
        <section aria-labelledby="stages" className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2.5">
            <h2 id="stages" className="text-heading">Stages</h2>
            <p className="text-caption text-muted">Suggested by Tila from your Physics files. Change anything.</p>
          </div>
          {stages.length ? (
            <ol className="card overflow-hidden">
              {stages.map((stage, index) => (
                <li key={stage.id} className={cx('flex items-center gap-4 border-t py-2.5 pl-5 pr-2.5 first:border-t-0', stage.isTest && 'bg-accent-soft')}>
                  <span
                    aria-hidden="true"
                    className={cx(
                      'flex size-10 shrink-0 items-center justify-center border-2 border-accent font-semibold',
                      stage.isTest ? 'rounded-xl bg-accent text-surface' : 'rounded-full text-accent',
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block">{stage.name}</strong>
                    <span className="block text-label text-muted">{stage.detail}</span>
                  </span>
                  <span className="flex">
                    <Button variant="quiet" iconOnly aria-label={`Move ${stage.name} up`} disabled={index === 0} onClick={() => move(index, index - 1)}>
                      <ChevronUp size={18} />
                    </Button>
                    <Button variant="quiet" iconOnly aria-label={`Move ${stage.name} down`} disabled={index === stages.length - 1} onClick={() => move(index, index + 1)}>
                      <ChevronDown size={18} />
                    </Button>
                    <Button variant="quiet" iconOnly aria-label={`Remove ${stage.name}`} onClick={() => setStages(stages.filter((item) => item !== stage))}>
                      <X size={18} />
                    </Button>
                  </span>
                </li>
              ))}
            </ol>
          ) : <p className="card p-5 text-muted">No stages yet. Add a study stage to start the path.</p>}
          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" onClick={() => add({ name: 'New study stage', detail: 'Choose pages and problems' })}>
              <BookOpen size={18} />Add a study stage
            </Button>
            <Button variant="secondary" onClick={() => add({ name: 'New mock test', detail: 'Covers the stages since the last test', isTest: true })}>
              <Flag size={18} />Add a mock test
            </Button>
            <ButtonLink to={paths.studyPath} className="sm:ml-auto">Create path</ButtonLink>
          </div>
          <SampleNote />
        </section>
      </div>
    </Page>
  );
}
