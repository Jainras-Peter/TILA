import type { ReactNode } from 'react';
import { Notebook } from 'lucide-react';
import { subjectBackground, type SubjectColor } from '../../../shared/subjects';
import { cx } from '../../../shared/utils/cx';

/** The inside of a notebook card. The list wraps it in a link and the new notebook page shows it as a preview. */
export function NotebookCover({ title, detail, color, children }: {
  title: string;
  detail: string;
  color: SubjectColor;
  children?: ReactNode;
}) {
  return (
    <span className="flex h-full min-h-[196px] flex-col gap-5 p-5">
      <span className={cx('flex size-10 items-center justify-center rounded-[9px] text-surface', subjectBackground[color])}>
        <Notebook size={20} />
      </span>
      <span>
        <strong className="block break-words text-heading">{title}</strong>
        <span className="text-label text-muted">{detail}</span>
      </span>
      {children && <span className="mt-auto border-t pt-3.5 text-caption text-muted">{children}</span>}
    </span>
  );
}
