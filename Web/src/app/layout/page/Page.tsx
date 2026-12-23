import type { ReactNode } from 'react';
import { cx } from '../../shared/utils/cx';

/** The content column of an app page, with an optional panel beside it. */
export function Page({ children, panel, className = 'space-y-8' }: {
  children: ReactNode;
  panel?: ReactNode;
  className?: string;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col xl:flex-row">
      <main className="min-w-0 flex-1 px-5 pb-14 pt-8 md:px-10 md:pt-10">
        <div className={cx('mx-auto max-w-[1120px]', className)}>{children}</div>
      </main>
      {panel}
    </div>
  );
}
