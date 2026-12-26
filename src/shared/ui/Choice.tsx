import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import styles from './Choice.module.css';

/**
 * Une réponse en relief : le bouton radio ou la case reste là pour le clavier et le lecteur d'écran,
 * sans se voir ; son libellé est la touche, avec un clou de laiton quand elle est choisie.
 */
export function Choice({
  children,
  ...input
}: InputHTMLAttributes<HTMLInputElement> & { type: 'radio' | 'checkbox'; children: ReactNode }) {
  const id = useId();
  return (
    <span className={styles.choice}>
      <input {...input} id={id} />
      <label htmlFor={id} className="lx-choix">
        <span className="lx-clou" aria-hidden="true" />
        <span className={styles.text}>{children}</span>
      </label>
    </span>
  );
}
