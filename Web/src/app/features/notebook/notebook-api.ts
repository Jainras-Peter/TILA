import type { NotebookDocument } from '../../core/models/document.model';
import type { NotebookDetail, NotebookSummary } from '../../core/models/notebook.model';
import { apiRequest, apiUpload, apiUrl } from '../../core/services/api';

const notebooks = '/notebooks';
export const notebookListPath = '/dashboard/notebooks';

export function notebookPath(id: string) {
  return `${notebookListPath}/${encodeURIComponent(id)}`;
}

export async function listNotebooks(signal: AbortSignal): Promise<NotebookSummary[]> {
  return (await apiRequest(notebooks, { signal })).json();
}

export async function createNotebook(title: string): Promise<NotebookSummary> {
  return (await apiRequest(notebooks, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })).json();
}

export async function getNotebook(id: string, signal: AbortSignal): Promise<NotebookDetail> {
  return (await apiRequest(`${notebooks}/${encodeURIComponent(id)}`, { signal })).json();
}

function documentsPath(id: string) {
  return `${notebooks}/${encodeURIComponent(id)}/documents`;
}

export function uploadDocument(id: string, file: File, onProgress: (percent: number) => void) {
  const data = new FormData();
  data.append('file', file);
  return apiUpload<NotebookDocument>(documentsPath(id), data, onProgress);
}

function documentPath(notebookId: string, documentId: string) {
  return `${documentsPath(notebookId)}/${encodeURIComponent(documentId)}`;
}

export async function retryDocument(notebookId: string, documentId: string): Promise<NotebookDocument> {
  return (await apiRequest(`${documentPath(notebookId, documentId)}/retry`, { method: 'POST' })).json();
}

export async function deleteDocument(notebookId: string, documentId: string) {
  await apiRequest(documentPath(notebookId, documentId), { method: 'DELETE' });
}

export function originalUrl(notebookId: string, documentId: string) {
  return apiUrl(`${documentPath(notebookId, documentId)}/original`);
}

export function fileCount(count: number) {
  return `${count} ${count === 1 ? 'file' : 'files'}`;
}
