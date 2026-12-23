import type { ReactNode } from 'react';

export function PageHeader({ title, children }: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="min-w-0 break-words text-title">{title}</h1>
      {children && <div className="flex flex-wrap gap-2.5">{children}</div>}
    </header>
  );
}
