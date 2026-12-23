import { useEffect, useRef, useState } from 'react';
import type { NotebookDocument } from '../../core/models/document.model';
import type { NotebookDetail } from '../../core/models/notebook.model';
import { ApiError } from '../../core/services/api';
import { deleteDocument, getNotebook, retryDocument } from './notebook-api';

const pollMilliseconds = 3000;

function withDocuments(notebook: NotebookDetail, documents: NotebookDocument[]): NotebookDetail {
  return { ...notebook, documents, documentCount: documents.length };
}

/** Loads a notebook, follows files while they are being read, and changes its files. */
export function useNotebook(notebookId: string) {
  const [notebook, setNotebook] = useState<NotebookDetail>();
  const [loadError, setLoadError] = useState<'missing' | 'failed'>();
  const [actionError, setActionError] = useState('');
  const [attempt, setAttempt] = useState(0);
  // Bumped on every local change so an older poll response cannot undo it.
  const version = useRef(0);

  useEffect(() => {
    const request = new AbortController();
    getNotebook(notebookId, request.signal).then(
      (item) => { if (!request.signal.aborted) setNotebook(item); },
      (failure: unknown) => {
        if (request.signal.aborted) return;
        setLoadError(failure instanceof ApiError && failure.status === 404 ? 'missing' : 'failed');
      },
    );
    return () => request.abort();
  }, [notebookId, attempt]);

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
    }, pollMilliseconds);
    return () => {
      window.clearInterval(timer);
      request.abort();
    };
  }, [notebookId, pending]);

  function reload() {
    setLoadError(undefined);
    setAttempt((current) => current + 1);
  }

  function addFile(file: NotebookDocument) {
    version.current += 1;
    setNotebook((current) => current && withDocuments(
      current, [file, ...current.documents.filter((item) => item.id !== file.id)],
    ));
  }

  async function retryFile(file: NotebookDocument) {
    setActionError('');
    try {
      const updated = await retryDocument(notebookId, file.id);
      version.current += 1;
      setNotebook((current) => current && withDocuments(
        current, current.documents.map((item) => (item.id === updated.id ? updated : item)),
      ));
    } catch {
      setActionError(`Could not retry ${file.name}. Try again.`);
    }
  }

  async function removeFile(file: NotebookDocument) {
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

  return { notebook, loadError, actionError, reload, addFile, retryFile, removeFile };
}
