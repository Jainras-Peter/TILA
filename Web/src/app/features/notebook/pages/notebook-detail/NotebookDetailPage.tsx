import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { NotebookDocument } from '../../../../core/models/document.model';
import type { NotebookDetail } from '../../../../core/models/notebook.model';
import { ApiError } from '../../../../core/services/api';
import { DocumentUpload } from '../../../document/components/document-upload/DocumentUpload';
import {
  deleteDocument, fileCount, getNotebook, notebookListPath, originalUrl, retryDocument,
} from '../../notebook-api';

const statusLabels = {
  UPLOADED: 'Uploaded',
  PROCESSING: 'Processing',
  READY: 'Ready',
  FAILED: 'Failed',
};

function withDocuments(notebook: NotebookDetail, documents: NotebookDocument[]): NotebookDetail {
  return { ...notebook, documents, documentCount: documents.length };
}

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

  // Bumped on every local change so an older poll response cannot undo it.
  const version = useRef(0);
  const [actionError, setActionError] = useState('');
  const pending = notebook?.documents.some(
    (file) => file.status === 'UPLOADED' || file.status === 'PROCESSING',
  );

  useEffect(() => {
    if (!pending) return undefined;
    const request = new AbortController();
    const timer = window.setInterval(() => {
      const seen = version.current;
      getNotebook(notebookId, request.signal).then(
        (item) => { if (!request.signal.aborted && seen === version.current) setNotebook(item); },
        () => {}, // keep the current list; the next tick tries again
      );
    }, 3000);
    return () => {
      window.clearInterval(timer);
      request.abort();
    };
  }, [notebookId, pending]);

  async function retry(file: NotebookDocument) {
    setActionError('');
    try {
      const updated = await retryDocument(notebookId, file.id);
      version.current += 1;
      setNotebook((current) => current && {
        ...current,
        documents: current.documents.map((item) => (item.id === updated.id ? updated : item)),
      });
    } catch {
      setActionError(`Could not retry ${file.name}. Try again.`);
    }
  }

  async function remove(file: NotebookDocument) {
    if (!window.confirm(`Delete ${file.name}? This cannot be undone.`)) return;
    setActionError('');
    try {
      await deleteDocument(notebookId, file.id);
      version.current += 1;
      // Count from the list: a poll may already have dropped this file.
      setNotebook((current) => current && withDocuments(
        current, current.documents.filter((item) => item.id !== file.id),
      ));
    } catch {
      setActionError(`Could not delete ${file.name}. Try again.`);
    }
  }

  function addDocument(file: NotebookDocument) {
    version.current += 1;
    setNotebook((current) => current && withDocuments(
      current, [file, ...current.documents.filter((item) => item.id !== file.id)],
    ));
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
            {actionError && <p role="alert" className="mt-4 text-sm text-red-700">{actionError}</p>}
            {notebook.documents.length === 0 ? (
              <p className="mt-6 rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-600">No files yet. Upload your first note to this notebook.</p>
            ) : (
              <ul className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
                {notebook.documents.map((file) => (
                  <li key={file.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
                    <div className="min-w-0">
                      <p className="break-all font-medium">{file.name}</p>
                      <p className="mt-1 text-sm text-slate-600" aria-live="polite">{statusLabels[file.status]}</p>
                      {file.status === 'FAILED' && file.failureReason && (
                        <p className="mt-1 text-sm text-red-700">{file.failureReason}</p>
                      )}
                      {file.status === 'READY' && file.unreadablePages.length > 0 && (
                        <p className="mt-1 text-sm text-amber-700">Could not read page(s) {file.unreadablePages.join(', ')}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-x-4">
                    {file.status === 'FAILED' && (
                      <button type="button" onClick={() => retry(file)} aria-label={`Retry ${file.name}`} className="text-sm font-semibold text-tila-brand hover:underline">
                        Retry
                      </button>
                    )}
                    <a href={originalUrl(notebook.id, file.id)} download={file.name} aria-label={`Download ${file.name}`} className="text-sm font-semibold text-tila-brand hover:underline">
                      Download
                    </a>
                    <button type="button" onClick={() => remove(file)} aria-label={`Delete ${file.name}`} className="text-sm font-semibold text-red-700 hover:underline">
                      Delete
                    </button>
                    </div>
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
