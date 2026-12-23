import { useRef, useState, type DragEvent } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '../../../../shared/components/button/Button';
import { cx } from '../../../../shared/utils/cx';
import type { UploadItem } from '../../useDocumentUploads';

export function FilePicker({ disabled, onSelect, className }: {
  disabled?: boolean;
  onSelect: (files: File[]) => void;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function select(list: FileList | null) {
    const files = Array.from(list ?? []);
    if (files.length && !disabled) onSelect(files);
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    select(event.dataTransfer.files);
  }

  return (
    <div
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={drop}
      className={cx(
        'flex flex-wrap items-center gap-x-3.5 gap-y-3 rounded-card border border-dashed p-4',
        dragging ? 'border-accent bg-accent-soft' : 'border-field',
        className,
      )}
    >
      <input
        ref={input}
        type="file"
        accept=".pdf,.txt,.jpg,.jpeg,.png,.webp"
        multiple
        hidden
        aria-label="Choose study files"
        onChange={(event) => { select(event.currentTarget.files); event.currentTarget.value = ''; }}
      />
      <Button variant="secondary" disabled={disabled} onClick={() => input.current?.click()}>
        <Upload size={18} />
        {disabled ? 'Uploading…' : 'Choose files'}
      </Button>
      <p className="flex-1 basis-40 text-caption text-muted">Or drop them here. PDF, TXT, JPG, PNG or WebP.</p>
    </div>
  );
}

function uploadStatus({ state, percent, error }: UploadItem) {
  if (error) return error;
  if (state === 'uploading') return percent === 100 ? 'Saving…' : `Uploading ${percent}%`;
  return state === 'queued' ? 'Waiting' : 'Uploaded';
}

export function UploadList({ items }: { items: UploadItem[] }) {
  if (!items.length) return null;
  return (
    <ul aria-live="polite" className="space-y-1.5">
      {items.map((item, index) => (
        <li key={index} className="rounded-control bg-fill px-3 py-2 text-caption">
          <strong className="block break-all">{item.file.name}</strong>
          <span className={item.error ? 'text-danger' : 'text-muted'}>{uploadStatus(item)}</span>
        </li>
      ))}
    </ul>
  );
}
