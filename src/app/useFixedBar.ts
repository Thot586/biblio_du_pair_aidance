import { type RefObject, useLayoutEffect } from 'react';
import { suisLaBarre } from '../../vendor/socle/barre.js';

/**
 * L'en-tête reste en haut de l'écran pendant la lecture (socle, barre.css et barre.js). Sur téléphone et tablette, le
 * menu est sous la rangée du logo : seul le menu reste, la rangée du logo part avec la page (--barre-retrait).
 * La hauteur est mesurée : elle change avec la police, la taille du texte et la largeur.
 */
export function useFixedBar(
  header: RefObject<HTMLElement | null>,
  menu: RefObject<HTMLElement | null>,
): void {
  useLayoutEffect(() => {
    const bar = header.current;
    const links = menu.current;
    if (!bar || !links || typeof ResizeObserver === 'undefined') return undefined;

    const root = document.documentElement;
    const measure = () => {
      const button = bar.querySelector('button')?.getBoundingClientRect();
      const row = links.getBoundingClientRect();
      const under = button && row.top >= button.bottom;
      root.style.setProperty(
        '--barre-retrait',
        `${under ? row.top - bar.getBoundingClientRect().top : 0}px`,
      );
    };

    // Avant le socle, qui lit cette valeur dans ses propres mesures.
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    window.addEventListener('resize', measure);
    measure();
    const stop = suisLaBarre(bar);
    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [header, menu]);
}
