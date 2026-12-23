import { Download, RotateCw, Trash2 } from 'lucide-react';
import type { NotebookDocument } from '../../../core/models/document.model';
import { Button } from '../../../shared/components/button/Button';
import { cx } from '../../../shared/utils/cx';
import { formatFileSize } from '../../../shared/utils/format';
import { FilePicker, UploadList } from '../../document/components/file-picker/FilePicker';
import { useDocumentUploads } from '../../document/useDocumentUploads';
import { originalUrl } from '../notebook-api';

function fileStatus(file: NotebookDocument) {
  switch (file.status) {
    case 'UPLOADED': return { text: 'Waiting to be read' };
    case 'PROCESSING': return { text: 'Reading your file…' };
    case 'FAILED': return { text: file.failureReason ?? 'Tila could not read this file.', tone: 'text-danger' };
    case 'READY': return file.unreadablePages.length
      ? { text: `Could not read page ${file.unreadablePages.join(', ')}`, tone: 'text-warning' }
      : { text: formatFileSize(file.sizeBytes) };
  }
}

function FileRow({ file, notebookId, used, onToggle, onRetry, onRemove }: {
  file: NotebookDocument;
  notebookId: string;
  used: boolean;
  onToggle: () => void;
  onRetry: () => void;
  onRemove: () => void;
}) {
  const status = fileStatus(file);
  return (
    <li className="border-t pb-1 pt-3">
      <label className="flex items-start gap-3">
        <input type="checkbox" checked={used} disabled={file.status !== 'READY'} onChange={onToggle} />
        <span className="min-w-0">
          <strong className="block break-words text-label [overflow-wrap:anywhere]">{file.name}</strong>
          <span aria-live="polite" className={cx('block text-caption', status.tone ?? 'text-muted')}>{status.text}</span>
        </span>
      </label>
      <div className="flex justify-end">
        {file.status === 'FAILED' && (
          <Button variant="quiet" iconOnly aria-label={`Retry ${file.name}`} title="Retry" onClick={onRetry}><RotateCw size={16} /></Button>
        )}
        <a
          href={originalUrl(notebookId, file.id)}
          download={file.name}
          aria-label={`Download ${file.name}`}
          title="Download"
          className="btn btn-quiet btn-icon"
        >
          <Download size={16} />
        </a>
        <Button variant="danger" iconOnly aria-label={`Delete ${file.name}`} title="Delete" onClick={onRemove}><Trash2 size={16} /></Button>
      </div>
    </li>
  );
}

export function FilesPanel({ notebookId, files, unusedIds, error, onToggle, onAdded, onRetry, onRemove }: {
  notebookId: string;
  files: NotebookDocument[];
  unusedIds: string[];
  error: string;
  onToggle: (fileId: string) => void;
  onAdded: (file: NotebookDocument) => void;
  onRetry: (file: NotebookDocument) => void;
  onRemove: (file: NotebookDocument) => void;
}) {
  const uploads = useDocumentUploads();
  // The list below already shows saved files.
  const unfinished = uploads.items.filter((item) => item.state !== 'done');

  return (
    <>
      <FilePicker
        disabled={uploads.uploading}
        onSelect={(selected) => void uploads.upload(notebookId, selected, onAdded)}
        className={files.length ? undefined : 'flex-1 content-center justify-center text-center'}
      />
      <UploadList items={unfinished} />
      {error && <p role="alert" className="text-label text-danger">{error}</p>}
      {files.length > 0 && (
        <div>
          <p className="mb-2 text-caption text-muted">Tila answers from the files you tick.</p>
          <ul>
            {files.map((file) => (
              <FileRow
                key={file.id}
                file={file}
                notebookId={notebookId}
                used={file.status === 'READY' && !unusedIds.includes(file.id)}
                onToggle={() => onToggle(file.id)}
                onRetry={() => onRetry(file)}
                onRemove={() => onRemove(file)}
              />
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
