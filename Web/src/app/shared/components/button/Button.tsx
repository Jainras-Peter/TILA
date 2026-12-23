import type { ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cx } from '../../utils/cx';

// Written out in full so Tailwind keeps these classes.
const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  quiet: 'btn-quiet',
  danger: 'btn-danger',
};

interface ButtonStyle {
  variant?: keyof typeof variants;
  /** A square button that holds one icon. Give it an aria-label. */
  iconOnly?: boolean;
}

function buttonClass({ variant = 'primary', iconOnly }: ButtonStyle, className?: string) {
  return cx('btn', variants[variant], iconOnly && 'btn-icon', className);
}

export function Button({
  variant, iconOnly, className, type = 'button', ...props
}: ButtonStyle & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={buttonClass({ variant, iconOnly }, className)} {...props} />;
}

export function ButtonLink({ variant, iconOnly, className, ...props }: ButtonStyle & LinkProps) {
  return <Link className={buttonClass({ variant, iconOnly }, className)} {...props} />;
}
