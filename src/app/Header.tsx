import { useEffect, useRef } from 'react';
import { Link, NavLink, useHref, useLocation } from 'react-router';
import { course } from '@/content/course';
import { editorial } from '@/content/editorial';
import { onOpenDisplaySettings } from '@/features/preferences/displaySettings';
import { PreferencesDialog } from '@/features/preferences/PreferencesDialog';
import { preferencesStore } from '@/features/preferences/preferencesStore';
import { SiteSearch } from '@/features/search/SiteSearch';
import { useStore } from '@/shared/lib/createStore';
import { SlidersIcon } from '@/shared/ui/icons';
import styles from './Header.module.css';
import { useFixedBar } from './useFixedBar';
import { useMediaQuery } from './useMediaQuery';

const NAV_ITEMS = [
  { to: '/outils', label: editorial.navigation.tools },
  { to: '/glossaire', label: editorial.navigation.glossary },
  { to: '/aide', label: editorial.navigation.help },
] as const;

/** Sous ces largeurs, la recherche et « Affichage » ne tiennent pas dans la rangée des rubriques. */
const NARROW = '(max-width: 52rem)';
const NARROW_FOR_BIG_TEXT = '(max-width: 100rem)';

/** La page au-dessus : la section d'une page ou d'un quiz, la boîte d'un outil, sinon l'accueil. */
function parentPath(pathname: string): string {
  const [first, second] = pathname.split('/').filter(Boolean);
  const hasChildren = first === 'outils' || course.some(({ slug }) => slug === first);
  return second && hasChildren ? `/${first}` : '/';
}

/**
 * La barre du haut : accueil, retour, nom du site, rubriques, recherche, affichage. Elle tient sur une rangée et reste
 * en haut quand on descend. Sur un écran étroit, la recherche et « Affichage » passent sous elle, avec la page.
 */
export function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  // Un lien ordinaire : le module naviguer.js du socle en fait un retour, sans que React Router le prenne avant lui.
  const parent = useHref(parentPath(pathname));
  const { textSize, readingFont } = useStore(preferencesStore);
  const bigText = textSize !== 'normal' || readingFont !== 'standard';
  const small = useMediaQuery(NARROW);
  const medium = useMediaQuery(NARROW_FOR_BIG_TEXT);
  const narrow = small || (bigText && medium);
  const atHome = pathname === '/';
  useFixedBar(header, menu);

  // Le pied de page, une leçon ou « À propos » ouvrent la même fenêtre que le bouton.
  useEffect(
    () =>
      onOpenDisplaySettings(() => {
        if (!dialog.current?.open) dialog.current?.showModal();
      }),
    [],
  );

  const tools = (
    <>
      <SiteSearch className={styles.search} />
      <button
        type="button"
        className={`lx-touche lx-touche--sombre ${styles.displayButton}`}
        onClick={() => dialog.current?.showModal()}
      >
        <SlidersIcon className={styles.displayIcon} />
        Affichage
      </button>
    </>
  );

  return (
    <>
      <header
        ref={header}
        className={`lx-bande lx-bande--haut barre-fixe ${styles.header}`}
        data-site-header
      >
        <div className={styles.inner}>
          <Link
            to="/"
            className="lx-touche lx-touche--sombre barre-accueil"
            aria-current={atHome ? 'page' : undefined}
          >
            <span>Accueil</span>
          </Link>
          {!atHome && (
            <a href={parent} className="lx-touche lx-touche--sombre barre-retour">
              <span>Retour</span>
            </a>
          )}
          <p className={styles.brand}>
            <svg viewBox="0 0 32 32" className={styles.logo} aria-hidden="true" focusable="false">
              <path d="M0 32A32 32 0 0 1 32 0v32z" fill="var(--sarcelle)" />
              <circle cx="23" cy="9" r="5" fill="var(--rose)" />
            </svg>
            <span>{editorial.navigation.brand}</span>
          </p>
          <nav ref={menu} aria-label="Navigation principale" className={styles.nav}>
            {NAV_ITEMS.map(({ to, label }) => (
              <NavLink key={to} to={to} className={styles.navLink}>
                {label}
              </NavLink>
            ))}
          </nav>
          {!narrow && tools}
        </div>
      </header>
      {narrow && <div className={`lx-bande ${styles.tools}`}>{tools}</div>}
      {/* Hors de la barre : ses marges de défilement ne concernent pas la fenêtre. */}
      <PreferencesDialog ref={dialog} />
    </>
  );
}
