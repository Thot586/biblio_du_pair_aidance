import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { usePrefersReducedMotion } from '@/features/preferences/usePrefersReducedMotion';
import { describeTarget, pageDown, pageUp, pagingMove, readState } from '@/shared/lib/paging';
import { ChevronIcon } from '@/shared/ui/icons';
import styles from './ScreenByScreen.module.css';

/** L'accueil, les résultats et les ouvrages se consultent en défilement natif. */
const WITHOUT = new Set(['/', '/recherche', '/sources', '/glossaire']);

/** La place du bouton flottant, en bas à droite de la fenêtre, avec sa marge. En rem. */
const CORNER = { width: 17, height: 5 };

/** Des touches de la page, marquées `data-keep-clear`, seraient sous le bouton flottant. */
function coversControls(): boolean {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const left = window.innerWidth - CORNER.width * rem;
  const top = window.innerHeight - CORNER.height * rem;
  return Array.from(document.querySelectorAll('#contenu [data-keep-clear]')).some((el) => {
    const box = el.getBoundingClientRect();
    return box.right > left && box.bottom > top && box.top < window.innerHeight;
  });
}

/**
 * Lecture écran par écran des pages longues, et ligne qui montre la part lue de la page.
 * Le bouton « Écran suivant » descend d'un écran et s'arrête au début d'un bloc ; il disparaît en bas de page,
 * où les boutons de page prennent le relais, et là où il couvrirait les touches d'une animation.
 * Mêmes gestes au clavier : Entrée, Espace, → ou Page suivante ; Maj + Espace, ← ou Page précédente.
 */
export function ScreenByScreen() {
  const { pathname } = useLocation();
  const calm = usePrefersReducedMotion();
  const [state, setState] = useState({ fits: true, top: true, end: false, pager: false });
  const line = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const on = !WITHOUT.has(pathname);

  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = readState();
      // Les boutons de page sont à l'écran : ils deviennent l'action principale, le bouton flottant s'efface.
      const pager =
        coversControls() ||
        Array.from(document.querySelectorAll('#contenu [data-pager]')).some((el) => {
          const box = el.getBoundingClientRect();
          return box.height > 0 && box.top < window.innerHeight && box.bottom > 0;
        });
      const head = document.querySelector('[data-site-header]')?.getBoundingClientRect();
      // posée sur le bord bas de la barre : elle ne prend rien au contenu
      if (line.current) line.current.style.top = `${Math.max(0, (head?.bottom ?? 0) - 3)}px`;
      if (fill.current) fill.current.style.transform = `scaleX(${r.ratio})`;
      setState((p) =>
        p.fits === r.fits && p.top === r.top && p.end === r.end && p.pager === pager
          ? p
          : { fits: r.fits, top: r.top, end: r.end, pager },
      );
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    // Le contenu change de hauteur sans défiler : un bloc qui s'ouvre, une image qui arrive.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(ask);
    const main = document.getElementById('contenu');
    if (main) observer?.observe(main);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      observer?.disconnect();
    };
  }, [pathname, on]);

  const down = useCallback(() => pageDown(calm), [calm]);
  const up = useCallback(() => pageUp(calm), [calm]);

  useEffect(() => {
    if (!on) return;
    const onKey = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        document.fullscreenElement ||
        document.querySelector('dialog[open]')
      )
        return;
      const move = pagingMove(
        event.key,
        { shift: event.shiftKey, alt: event.altKey, ctrl: event.ctrlKey, meta: event.metaKey },
        describeTarget(event.target),
      );
      if (!move) return;
      const moved = move === 'down' ? down() : up();
      if (moved) event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [on, down, up]);

  if (!on || state.fits) return null;
  return (
    <>
      <div ref={line} className={styles.readLine} aria-hidden="true" data-print="hide">
        <span ref={fill} />
      </div>
      {!state.pager && (
        <div
          className={styles.group}
          role="group"
          aria-label="Lecture écran par écran"
          data-screen-next
          data-print="hide"
        >
          {!state.top && (
            <button
              type="button"
              className={`lx-touche lx-touche--petite ${styles.button} ${styles.up}`}
              onClick={up}
              aria-label="Écran précédent"
            >
              <ChevronIcon className={styles.iconUp} />
            </button>
          )}
          {!state.end && (
            <button
              type="button"
              className={`lx-touche lx-touche--petite ${styles.button}`}
              onClick={down}
            >
              <span>Écran suivant</span>
              <ChevronIcon className={styles.iconDown} />
            </button>
          )}
        </div>
      )}
    </>
  );
}
