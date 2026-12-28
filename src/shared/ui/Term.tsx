import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { Link } from 'react-router';
import { findGlossaryEntry } from '@/content/glossary';
import { quandOnFerme } from '../../../vendor/socle/naviguer.js';
import { bubblePosition } from './bubblePosition';
import { InlineText } from './InlineText';
import { stripInline } from './inlineText/parseInline';
import styles from './Term.module.css';

type TermMode = 'closed' | 'preview' | 'detail';

const CLOSE_DELAY_MS = 180;

function pageInDefinition(event: ReactKeyboardEvent<HTMLSpanElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key !== 'PageUp' && event.key !== 'PageDown') return;
  const box = event.currentTarget;
  const direction = event.key === 'PageDown' ? 1 : -1;
  event.preventDefault();
  box.scrollBy({ top: direction * box.clientHeight, behavior: 'instant' });
}

/**
 * Un mot technique. Survol ou clavier : l’explication courte.
 * Clic ou toucher : le détail, puis le lien vers le glossaire.
 */
export function Term({ id, label }: { id: string; label?: string | undefined }) {
  const entry = findGlossaryEntry(id);
  const [mode, setMode] = useState<TermMode>('closed');
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  // Vrai le temps de rendre le curseur au mot : sa bulle courte ne doit pas se rouvrir.
  const giving = useRef(false);
  const bubbleId = useId();

  const place = useCallback(() => {
    if (!trigger.current || !bubble.current) return;
    // La barre de navigation reste collée en haut de l’écran : la bulle ne doit pas passer dessous.
    const pinnedTop = Math.max(
      0,
      document.querySelector('header')?.getBoundingClientRect().bottom ?? 0,
    );
    const { left, top } = bubblePosition(
      trigger.current.getBoundingClientRect(),
      { width: bubble.current.offsetWidth, height: bubble.current.offsetHeight },
      { width: window.innerWidth, height: window.innerHeight },
      pinnedTop,
    );
    bubble.current.style.left = `${left}px`;
    bubble.current.style.top = `${top}px`;
  }, []);

  const cancelClose = () => window.clearTimeout(closeTimer.current);

  const backToWord = useCallback(() => {
    giving.current = true;
    trigger.current?.focus({ preventScroll: true });
    giving.current = false;
  }, []);

  const openPreview = () => {
    if (giving.current) return;
    cancelClose();
    setMode((current) => (current === 'closed' ? 'preview' : current));
  };

  const closePreviewSoon = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(
      () => setMode((current) => (current === 'preview' ? 'closed' : current)),
      CLOSE_DELAY_MS,
    );
  };

  const toggleDetail = () => {
    cancelClose();
    setMode((current) => (current === 'detail' ? 'closed' : 'detail'));
  };

  // La taille de la bulle dépend de son contenu : on la mesure avant de l’afficher à l’écran.
  useLayoutEffect(() => {
    place();
    if (mode === 'detail') bubble.current?.focus({ preventScroll: true });
  }, [mode, place]);

  useEffect(() => {
    if (mode === 'closed') return undefined;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMode('closed');
      if (root.current?.contains(document.activeElement)) backToWord();
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setMode('closed');
    };
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOnOutsideClick);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [mode, place, backToWord]);

  // Au téléphone, le geste « retour » ferme le détail sans quitter la page.
  useEffect(() => {
    if (mode !== 'detail') return undefined;
    return quandOnFerme(() => {
      setMode('closed');
      backToWord();
    });
  }, [mode, backToWord]);

  useEffect(() => cancelClose, []);

  if (!entry) return <>{label ?? id}</>;

  return (
    <span
      ref={root}
      className={styles.term}
      onPointerEnter={(event) => event.pointerType === 'mouse' && openPreview()}
      onPointerLeave={(event) => event.pointerType === 'mouse' && closePreviewSoon()}
    >
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-haspopup="dialog"
        aria-expanded={mode === 'detail'}
        aria-controls={mode === 'detail' ? bubbleId : undefined}
        aria-describedby={mode === 'preview' ? bubbleId : undefined}
        onClick={toggleDetail}
        onFocus={openPreview}
        onBlur={closePreviewSoon}
      >
        {label ?? entry.term}
      </button>
      {mode !== 'closed' && (
        <span
          ref={bubble}
          id={bubbleId}
          className={styles.bubble}
          role={mode === 'preview' ? 'tooltip' : 'dialog'}
          aria-labelledby={mode === 'detail' ? `${bubbleId}-titre` : undefined}
          tabIndex={mode === 'detail' ? -1 : undefined}
          onKeyDown={mode === 'detail' ? pageInDefinition : undefined}
          data-term-popup
        >
          {mode === 'preview' ? (
            <strong className={styles.bubbleTerm}>{entry.term}</strong>
          ) : (
            <span className={`fenetre-tete ${styles.head}`}>
              <strong id={`${bubbleId}-titre`} className={styles.bubbleTerm}>
                {entry.term}
              </strong>
              <button
                type="button"
                className="lx-touche lx-touche--petite fenetre-fermer"
                onClick={() => {
                  setMode('closed');
                  backToWord();
                }}
              >
                Fermer
              </button>
            </span>
          )}
          <span>{stripInline(entry.definition)}</span>
          {mode === 'preview' ? (
            <span className={styles.hint}>Cliquez pour en savoir plus.</span>
          ) : (
            <>
              <span>
                <InlineText text={entry.detail} />
              </span>
              <Link to={`/glossaire#${entry.id}`} className={styles.more}>
                Voir tout le glossaire
              </Link>
            </>
          )}
        </span>
      )}
    </span>
  );
}
