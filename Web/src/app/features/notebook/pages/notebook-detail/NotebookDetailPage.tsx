import { useState } from 'react';
import { Plus, Settings } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import type { NotebookDetail } from '../../../../core/models/notebook.model';
import { paths } from '../../../../core/paths';
import { Page } from '../../../../layout/page/Page';
import { ButtonLink } from '../../../../shared/components/button/Button';
import { LoadState } from '../../../../shared/components/load-state/LoadState';
import { PageHeader } from '../../../../shared/components/page-header/PageHeader';
import { SubjectMark } from '../../../../shared/components/subject-mark/SubjectMark';
import { BrandMark } from '../../../../shared/components/wordmark/Wordmark';
import type { SubjectColor } from '../../../../shared/subjects';
import { cx } from '../../../../shared/utils/cx';
import { skillsFor, starterTutors, tutors, type Tutor } from '../../../tutor/tutor-data';
import { CreatePanel } from '../../components/CreatePanel';
import { FilesPanel } from '../../components/FilesPanel';
import { NotebookChat } from '../../components/NotebookChat';
import { SidePanel } from '../../components/SidePanel';
import { TutorMenu } from '../../components/TutorMenu';
import { loadPreferences } from '../../notebook-preferences';
import { useNotebook } from '../../useNotebook';

const tabs = ['Files', 'Chat', 'Create'] as const;
type Tab = (typeof tabs)[number];

function WorkspaceHeader({ title, color, choices, tutor, onSelectTutor }: {
  title: string;
  color: SubjectColor;
  choices: readonly Tutor[];
  tutor: Tutor;
  onSelectTutor: (tutor: Tutor) => void;
}) {
  return (
    <header className="relative flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5 px-1.5">
      <div className="flex min-w-0 items-center gap-3">
        <Link to={paths.dashboard} aria-label="Tila dashboard"><BrandMark className="size-9" /></Link>
        <ButtonLink to={paths.notebooks} variant="quiet">Notebooks</ButtonLink>
        <span aria-hidden="true" className="text-muted">/</span>
        <h1 className="flex min-w-0 items-center gap-2.5 text-subtitle">
          <SubjectMark color={color} />
          <span className="truncate">{title}</span>
        </h1>
      </div>
      <div className="flex items-center gap-2 md:ml-auto">
        <ButtonLink to={paths.newNotebook} variant="quiet" className="hidden px-3 md:inline-flex">
          <Plus size={18} />New notebook
        </ButtonLink>
        <TutorMenu tutors={choices} current={tutor} onSelect={onSelectTutor} />
        <ButtonLink to={paths.settings} variant="quiet" iconOnly aria-label="Settings"><Settings size={20} /></ButtonLink>
      </div>
    </header>
  );
}

function Workspace({ notebook, actions }: {
  notebook: NotebookDetail;
  actions: Pick<ReturnType<typeof useNotebook>, 'actionError' | 'addFile' | 'retryFile' | 'removeFile'>;
}) {
  const { color, tutorIds } = loadPreferences(notebook.id);
  const chosen = tutors.filter((item) => tutorIds.includes(item.id));
  const choices = chosen.length ? chosen : starterTutors;
  const [tutor, setTutor] = useState(choices[0]);
  const [tab, setTab] = useState<Tab>('Chat');
  const [unusedIds, setUnusedIds] = useState<string[]>([]);
  const usedCount = notebook.documents.filter(
    (file) => file.status === 'READY' && !unusedIds.includes(file.id),
  ).length;

  function toggleFile(id: string) {
    setUnusedIds(unusedIds.includes(id) ? unusedIds.filter((item) => item !== id) : [...unusedIds, id]);
  }

  return (
    <div className="flex h-dvh flex-col gap-3 p-3">
      <WorkspaceHeader title={notebook.title} color={color} choices={choices} tutor={tutor} onSelectTutor={setTutor} />
      <div role="group" aria-label="Notebook view" className="flex border-b lg:hidden">
        {tabs.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === tab}
            onClick={() => setTab(item)}
            className={cx(
              'min-h-12 flex-1 border-b-2 text-label font-semibold',
              item === tab ? 'border-ink' : 'border-transparent text-muted',
            )}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 gap-3">
        <SidePanel title="Files" side="left" active={tab === 'Files'}>
          <FilesPanel
            notebookId={notebook.id}
            files={notebook.documents}
            unusedIds={unusedIds}
            error={actions.actionError}
            onToggle={toggleFile}
            onAdded={actions.addFile}
            onRetry={actions.retryFile}
            onRemove={actions.removeFile}
          />
        </SidePanel>
        <main className={cx('min-w-0 flex-1 flex-col lg:flex', tab === 'Chat' ? 'flex' : 'hidden')}>
          <NotebookChat
            title={notebook.title}
            tutor={tutor}
            skills={skillsFor(tutor.id).map((skill) => skill.name)}
            fileCount={usedCount}
          />
        </main>
        <SidePanel title="Create" side="right" active={tab === 'Create'}><CreatePanel /></SidePanel>
      </div>
    </div>
  );
}

function NotebookPage({ notebookId }: { notebookId: string }) {
  const { notebook, loadError, reload, ...actions } = useNotebook(notebookId);
  if (notebook) return <Workspace notebook={notebook} actions={actions} />;

  return (
    <Page>
      <PageHeader title="Notebook">
        <ButtonLink to={paths.notebooks} variant="secondary">All notebooks</ButtonLink>
      </PageHeader>
      <LoadState
        loading="Loading notebook…"
        error={loadError && (loadError === 'missing' ? 'Notebook not found.' : 'Could not load this notebook.')}
        onRetry={loadError === 'failed' ? reload : undefined}
      />
    </Page>
  );
}

export function NotebookDetailPage() {
  const { notebookId } = useParams();
  return notebookId ? <NotebookPage key={notebookId} notebookId={notebookId} /> : null;
}
