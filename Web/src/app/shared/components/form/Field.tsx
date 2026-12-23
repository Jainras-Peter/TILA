import {
  useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react';
import { ChevronDown } from 'lucide-react';
import { cx } from '../../utils/cx';

export function TextField({ label, hint, error, trailing, className, ...props }: {
  label: string;
  hint?: string;
  error?: string;
  trailing?: ReactNode;
} & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const note = error || hint;
  return (
    <div className={cx('min-w-0', className)}>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <input
          id={id}
          className={cx('field', !!trailing && 'pr-20')}
          aria-invalid={!!error}
          aria-describedby={note ? `${id}-note` : undefined}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {note && (
        <p id={`${id}-note`} className={cx('mt-1.5 text-label', error ? 'text-danger' : 'text-muted')}>{note}</p>
      )}
    </div>
  );
}

export function TextAreaField({ label, className, ...props }: {
  label: string;
} & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">{label}</label>
      <textarea id={id} className="field resize-y" {...props} />
    </div>
  );
}

export function SelectField({ label, options, className, ...props }: {
  label: string;
  options: readonly string[];
} & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className={cx('min-w-0', className)}>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <select id={id} className="field appearance-none pr-10" {...props}>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
        <ChevronDown size={18} className="pointer-events-none absolute inset-y-0 right-3 my-auto text-muted" />
      </div>
    </div>
  );
}
