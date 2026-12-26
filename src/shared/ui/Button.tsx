import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary';

/** La touche en relief du socle. La touche pleine est l'action de l'écran : une seule à la fois. */
export const touchClass = (variant: Variant) =>
  variant === 'primary' ? 'lx-touche lx-touche--pleine' : 'lx-touche';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = 'primary', className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={[touchClass(variant), styles.button, className].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}

export function LinkButton({
  to,
  variant = 'primary',
  onClick,
  children,
}: {
  to: string;
  variant?: Variant;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <Link to={to} className={`${touchClass(variant)} ${styles.button}`} onClick={onClick}>
      {children}
    </Link>
  );
}
