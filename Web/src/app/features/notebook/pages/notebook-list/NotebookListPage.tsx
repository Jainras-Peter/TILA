import { Link } from 'react-router-dom';
import { fileCount, notebookListPath, notebookPath } from '../../notebook-api';
import { useNotebookList } from '../../useNotebookList';

export function NotebookListPage() {
  const { notebooks, error, retry } = useNotebookList();

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">My Notebooks</h1>
        <Link to={`${notebookListPath}/new`} className="rounded-xl bg-tila-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-tila-brandHover">
          New notebook
        </Link>
      </header>
      {error ? (
        <div role="alert" className="rounded-xl border border-slate-200 bg-white p-5">
          Could not load your notebooks.{' '}
          <button className="font-semibold text-tila-brand" onClick={retry}>Try again</button>
        </div>
      ) : !notebooks ? <p role="status">Loading notebooks…</p> : notebooks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <h2 className="text-lg font-semibold">No notebooks yet</h2>
          <p className="mt-2 text-sm text-slate-600">Create a notebook for a subject to start adding your study material.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {notebooks.map((notebook) => (
            <li key={notebook.id}>
              <Link to={notebookPath(notebook.id)} className="block h-full rounded-2xl border border-slate-200 bg-white p-5 hover:border-tila-brand hover:bg-tila-brandSoft">
                <h2 className="break-words text-lg font-semibold">{notebook.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{fileCount(notebook.documentCount)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
