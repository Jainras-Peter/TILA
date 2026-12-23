import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { paths } from '../../../core/paths';
import { Avatar } from '../../../shared/components/avatar/Avatar';
import { cx } from '../../../shared/utils/cx';
import type { Tutor } from '../../tutor/tutor-data';

export function TutorMenu({ tutors, current, onSelect }: {
  tutors: readonly Tutor[];
  current: Tutor;
  onSelect: (tutor: Tutor) => void;
}) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    function closeOutside(event: PointerEvent) {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div ref={menu} className="md:relative" onKeyDown={(event) => { if (event.key === 'Escape' && open) close(); }}>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="btn btn-secondary pl-2 pr-3"
      >
        <Avatar name={current.name} size="sm" />
        {current.name}
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full z-10 mt-2 rounded-card border bg-surface p-2 shadow-float md:left-auto md:w-[330px]">
          {tutors.map((tutor) => (
            <button
              key={tutor.id}
              type="button"
              aria-pressed={tutor === current}
              onClick={() => { onSelect(tutor); close(); }}
              className={cx(
                'flex min-h-[60px] w-full items-center gap-3 rounded-control px-2.5 py-2 text-left text-label',
                tutor === current ? 'bg-accent-soft' : 'hover:bg-fill',
              )}
            >
              <Avatar name={tutor.name} />
              <span>
                <strong className="block">{tutor.name}</strong>
                <span className="text-caption text-muted">{tutor.tagline}</span>
              </span>
            </button>
          ))}
          <Link to={paths.newAgent} className="btn btn-quiet mt-1 w-full justify-start px-4">
            <Plus size={18} />Create an agent
          </Link>
        </div>
      )}
    </div>
  );
}
