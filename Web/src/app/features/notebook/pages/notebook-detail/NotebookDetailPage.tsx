import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { NotebookDocument } from '../../../../core/models/document.model';
import type { NotebookDetail } from '../../../../core/models/notebook.model';
import { ApiError } from '../../../../core/services/api';
import { DocumentUpload } from '../../../document/components/document-upload/DocumentUpload';
import { fileCount, getNotebook, notebookListPath, originalUrl } from '../../notebook-api';

const statusLabels = {
  UPLOADED: 'Uploaded',
  PROCESSING: 'Processing',
  READY: 'Ready',
  FAILED: 'Failed',
};

export function NotebookDetailPage() {
  const { notebookId } = useParams();
  return notebookId ? <NotebookPage key={notebookId} notebookId={notebookId} /> : null;
}

function NotebookPage({ notebookId }: { notebookId: string }) {
  const [notebook, setNotebook] = useState<NotebookDetail>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    getNotebook(notebookId, request.signal).then(
      (item) => { if (!request.signal.aborted) setNotebook(item); },
      (failure: unknown) => {
        if (request.signal.aborted) return;
        setError(failure instanceof ApiError && failure.status === 404
          ? 'Notebook not found.'
          : 'Could not load this notebook.');
      },
    );
    return () => request.abort();
  }, [notebookId, attempt]);

  function addDocument(file: NotebookDocument) {
    setNotebook((current) => current && {
      ...current,
      documentCount: current.documentCount + 1,
      documents: [file, ...current.documents],
    });
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <Link to={notebookListPath} className="text-sm font-semibold text-tila-brand">← My Notebooks</Link>
      {error ? (
        <p role="alert" className="mt-5">
          {error}{' '}
          {error !== 'Notebook not found.' && (
            <button className="font-semibold text-tila-brand" onClick={() => {
              setError('');
              setAttempt((current) => current + 1);
            }}>Try again</button>
          )}
        </p>
      ) : !notebook ? (
        <p className="mt-5" role="status">Loading notebook…</p>
      ) : (
        <>
          <header className="mb-6 mt-4">
            <h1 className="break-words text-3xl font-bold tracking-tight">{notebook.title}</h1>
            <p className="mt-2 text-sm text-slate-600">{fileCount(notebook.documentCount)}</p>
          </header>
          <section aria-labelledby="study-files" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <h2 id="study-files" className="mb-4 text-lg font-semibold">Study files</h2>
            <DocumentUpload notebookId={notebook.id} onUploaded={addDocument} />
            {notebook.documents.length === 0 ? (
              <p className="mt-6 rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-600">No files yet. Upload your first note to this notebook.</p>
            ) : (
              <ul className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
                {notebook.documents.map((file) => (
                  <li key={file.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
                    <div className="min-w-0">
                      <p className="break-all font-medium">{file.name}</p>
                      <p className="mt-1 text-sm text-slate-600">{statusLabels[file.status]}</p>
                    </div>
                    <a href={originalUrl(notebook.id, file.id)} download={file.name} aria-label={`Download ${file.name}`} className="text-sm font-semibold text-tila-brand hover:underline">
                      Download
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </section>
  );
}
