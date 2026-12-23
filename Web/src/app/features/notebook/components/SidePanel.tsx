import { useState, type ReactNode } from 'react';
import { PanelLeft, PanelRight } from 'lucide-react';
import { Button } from '../../../shared/components/button/Button';
import { cx } from '../../../shared/utils/cx';

/** A panel beside the chat. It folds away on wide screens and fills the page as a tab on small ones. */
export function SidePanel({ title, side, active, children }: {
  title: string;
  side: 'left' | 'right';
  /** Whether this is the open tab on a small screen. */
  active: boolean;
  children: ReactNode;
}) {
  const [folded, setFolded] = useState(false);
  const Icon = side === 'left' ? PanelLeft : PanelRight;

  return (
    <section
      aria-label={title}
      className={cx(
        'min-h-0 flex-1 flex-col overflow-y-auto rounded-card border bg-paper py-3 lg:flex lg:flex-none',
        active ? 'flex' : 'hidden',
        folded ? 'lg:w-[60px] lg:items-center' : 'lg:w-[300px]',
      )}
    >
      <div className={cx('flex min-h-11 items-center justify-between', !folded && 'px-[18px]')}>
        <h2 className={cx('text-heading', folded && 'lg:hidden')}>{title}</h2>
        <Button
          variant="quiet"
          iconOnly
          className={cx('hidden lg:inline-flex', !folded && '-mr-2.5')}
          aria-label={`${folded ? 'Show' : 'Hide'} ${title.toLowerCase()}`}
          aria-expanded={!folded}
          onClick={() => setFolded(!folded)}
        >
          <Icon size={20} />
        </Button>
      </div>
      <div className={cx('flex flex-1 flex-col gap-4 px-[18px] pb-3 pt-2', folded && 'lg:hidden')}>{children}</div>
    </section>
  );
}
