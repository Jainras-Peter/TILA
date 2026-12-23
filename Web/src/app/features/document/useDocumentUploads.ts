import { useState } from 'react';
import type { NotebookDocument } from '../../core/models/document.model';
import { ApiError } from '../../core/services/api';
import { uploadDocument } from '../notebook/notebook-api';

export interface UploadItem {
  file: File;
  state: 'queued' | 'uploading' | 'done' | 'failed';
  percent: number;
  error?: string;
}

export function useDocumentUploads() {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [uploading, setUploading] = useState(false);

  function update(index: number, change: Partial<UploadItem>) {
    setItems((current) => current.map((item, itemIndex) => (
      itemIndex === index ? { ...item, ...change } : item
    )));
  }

  /** Uploads one file at a time. Resolves to true when every file was saved. */
  async function upload(notebookId: string, files: File[], onUploaded?: (file: NotebookDocument) => void) {
    let allSaved = true;
    setUploading(true);
    setItems(files.map((file) => ({ file, state: 'queued', percent: 0 })));
    for (const [index, file] of files.entries()) {
      update(index, { state: 'uploading' });
      try {
        const saved = await uploadDocument(notebookId, file, (percent) => update(index, { percent }));
        onUploaded?.(saved);
        update(index, { state: 'done' });
      } catch (error) {
        allSaved = false;
        const message = error instanceof ApiError
          ? error.userMessage ?? (error.status === 401 ? 'Sign in again and retry.' : undefined)
          : undefined;
        update(index, { state: 'failed', error: message ?? 'Upload failed. Select this file again to retry.' });
      }
    }
    setUploading(false);
    return allSaved;
  }

  return { items, uploading, upload };
}
