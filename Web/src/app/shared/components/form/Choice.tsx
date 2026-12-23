import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';

/** A checkbox or radio with its text. Boxed choices stand alone; the others stack as rows in a card. */
export function ChoiceRow({ title, description, leading, trailing, boxed, type = 'checkbox', className, ...input }: {
  title: string;
  description?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  boxed?: boolean;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'title'>) {
  return (
    <label
      data-selected={boxed && !!input.checked}
      className={cx(
        'flex min-h-12 cursor-pointer items-center gap-3.5',
        boxed ? 'option px-4 py-3' : 'border-t px-[18px] py-3 first:border-t-0',
        className,
      )}
    >
      <input type={type} {...input} />
      {leading}
      <span className="min-w-0 flex-1">
        <strong className="block text-body">{title}</strong>
        {description && <span className="block text-label text-muted">{description}</span>}
      </span>
      {trailing}
    </label>
  );
}

export function OptionButton({ selected, className, ...props }: {
  selected: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-selected={selected}
      className={cx('option inline-flex min-h-11 items-center gap-2.5 px-4 text-label font-semibold', className)}
      {...props}
    />
  );
}

export function OptionGroup<T extends string | number>({ label, options, value, onChange, format = String }: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  format?: (value: T) => string;
}) {
  return (
    <fieldset>
      <legend className="field-label">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <OptionButton key={option} selected={option === value} onClick={() => onChange(option)}>
            {format(option)}
          </OptionButton>
        ))}
      </div>
    </fieldset>
  );
}
