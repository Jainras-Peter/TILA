import { useRef, useState, type ChangeEvent } from 'react';
import type { NotebookDocument } from '../../../../core/models/document.model';
import { ApiError } from '../../../../core/services/api';
import { uploadDocument } from '../../../notebook/notebook-api';

interface UploadItem {
  file: File;
  state: 'queued' | 'uploading' | 'done' | 'failed';
  percent: number;
  error?: string;
}

export function DocumentUpload({ notebookId, onUploaded }: {
  notebookId: string;
  onUploaded: (file: NotebookDocument) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<UploadItem[]>([]);
  const [uploading, setUploading] = useState(false);

  function update(index: number, change: Partial<UploadItem>) {
    setItems((current) => current.map((item, itemIndex) => (
      itemIndex === index ? { ...item, ...change } : item
    )));
  }

  async function selectFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (!files.length || uploading) return;
    setUploading(true);
    setItems(files.map((file) => ({ file, state: 'queued', percent: 0 })));
    try {
      for (const [index, file] of files.entries()) {
        update(index, { state: 'uploading' });
        try {
          const saved = await uploadDocument(notebookId, file, (percent) => update(index, { percent }));
          onUploaded(saved);
          update(index, { state: 'done' });
        } catch (error) {
          const message = error instanceof ApiError
            ? error.userMessage ?? (error.status === 401 ? 'Sign in again and retry.' : undefined)
            : undefined;
          update(index, { state: 'failed', error: message ?? 'Upload failed. Select this file again to retry.' });
        }
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <input
          ref={input}
          type="file"
          accept=".pdf,.txt,.jpg,.jpeg,.png,.webp"
          multiple
          hidden
          onChange={selectFiles}
          aria-label="Choose study files"
        />
        <button type="button" onClick={() => input.current?.click()} disabled={uploading} className="rounded-xl bg-tila-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-tila-brandHover disabled:opacity-60">
          {uploading ? 'Uploading…' : 'Upload files'}
        </button>
        <p className="text-sm text-slate-600">PDF, TXT, JPG, PNG, or WebP</p>
      </div>
      {items.length > 0 && (
        <ul className="mt-4 space-y-2" aria-live="polite">
          {items.map(({ file, state, percent, error }, index) => (
            <li key={index} className="flex flex-wrap items-center gap-x-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">
              <span className="min-w-0 break-all font-medium">{file.name}</span>
              <span className={error ? 'text-red-700' : 'text-slate-600'}>
                {error ?? (
                  state === 'uploading' ? (percent === 100 ? 'Saving…' : `Uploading ${percent}%`)
                    : state === 'queued' ? 'Waiting' : 'Uploaded'
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
