import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { NotebookSummary } from '../../../../core/models/notebook.model';
import { paths } from '../../../../core/paths';
import { Page } from '../../../../layout/page/Page';
import { LoadState } from '../../../../shared/components/load-state/LoadState';
import { PageHeader } from '../../../../shared/components/page-header/PageHeader';
import { plural } from '../../../../shared/utils/format';
import { tutors } from '../../../tutor/tutor-data';
import { NotebookCover } from '../../components/NotebookCover';
import { loadPreferences } from '../../notebook-preferences';
import { useNotebookList } from '../../useNotebookList';

function NotebookCard({ notebook }: { notebook: NotebookSummary }) {
  const { color, tutorIds } = loadPreferences(notebook.id);
  const tutorNames = tutors.filter((tutor) => tutorIds.includes(tutor.id)).map((tutor) => tutor.name);
  const created = new Date(notebook.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

  return (
    <Link to={paths.notebook(notebook.id)} className="card block h-full rounded-xl transition-colors hover:border-field">
      <NotebookCover title={notebook.title} detail={plural(notebook.documentCount, 'file')} color={color}>
        <span className="block">{tutorNames.join(', ') || 'No tutor yet'}</span>
        <span className="block">Created {created}</span>
      </NotebookCover>
    </Link>
  );
}

export function NotebookListPage() {
  const { notebooks, error, retry } = useNotebookList();
  const [search, setSearch] = useState('');
  const matches = notebooks?.filter((notebook) => notebook.title.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <Page>
      <PageHeader title="Notebooks">
        {!!notebooks?.length && (
          <input
            type="search"
            aria-label="Find a subject"
            placeholder="Find a subject"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="field sm:w-[280px]"
          />
        )}
      </PageHeader>
      {!matches ? (
        <LoadState loading="Loading notebooks…" error={error ? 'Could not load your notebooks.' : undefined} onRetry={retry} />
      ) : (
        <>
          {search.trim() && !matches.length && <p role="status" className="text-muted">No subject matches “{search.trim()}”.</p>}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {matches.map((notebook) => <li key={notebook.id}><NotebookCard notebook={notebook} /></li>)}
            <li>
              <Link
                to={paths.newNotebook}
                className="flex h-full min-h-[196px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-field font-semibold hover:bg-paper"
              >
                <Plus size={24} />
                Add a subject
              </Link>
            </li>
          </ul>
        </>
      )}
    </Page>
  );
}
