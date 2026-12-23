import { useEffect, useState } from 'react';
import type { NotebookSummary } from '../../core/models/notebook.model';
import { listNotebooks } from './notebook-api';

export function useNotebookList() {
  const [notebooks, setNotebooks] = useState<NotebookSummary[]>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    listNotebooks(request.signal).then(
      (items) => { if (!request.signal.aborted) setNotebooks(items); },
      () => { if (!request.signal.aborted) setError(true); },
    );
    return () => request.abort();
  }, [attempt]);

  function retry() {
    setError(false);
    setAttempt((value) => value + 1);
  }

  return { notebooks, error, retry };
}
