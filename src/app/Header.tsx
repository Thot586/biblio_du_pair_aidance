import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { course } from '@/content/course';
import { editorial } from '@/content/editorial';
import { onOpenDisplaySettings } from '@/features/preferences/displaySettings';
import { PreferencesDialog } from '@/features/preferences/PreferencesDialog';
import { SiteSearch } from '@/features/search/SiteSearch';
import { SlidersIcon } from '@/shared/ui/icons';
import styles from './Header.module.css';
import { useFixedBar } from './useFixedBar';

const NAV_ITEMS = [
  { to: '/outils', label: editorial.navigation.tools },
  { to: '/glossaire', label: editorial.navigation.glossary },
  { to: '/aide', label: editorial.navigation.help },
] as const;

/** L'accueil, les sections et leurs leçons forment le parcours : l'onglet reste allumé. */
function isInCourse(pathname: string): boolean {
  return (
    pathname === '/' ||
    course.some(({ slug }) => pathname === `/${slug}` || pathname.startsWith(`/${slug}/`))
  );
}

export function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  useFixedBar(header, menu);

  // Le pied de page, une leçon ou « À propos » ouvrent la même fenêtre que le bouton.
  useEffect(
    () =>
      onOpenDisplaySettings(() => {
        if (!dialog.current?.open) dialog.current?.showModal();
      }),
    [],
  );

  return (
    <header
      ref={header}
      className={`lx-bande lx-bande--haut barre-fixe ${styles.header}`}
      data-site-header
    >
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <svg viewBox="0 0 32 32" className={styles.logo} aria-hidden="true" focusable="false">
            <path d="M0 32A32 32 0 0 1 32 0v32z" fill="var(--sarcelle)" />
            <circle cx="23" cy="9" r="5" fill="var(--rose)" />
          </svg>
          <span className={styles.brandName}>{editorial.navigation.brand}</span>
        </Link>
        <nav ref={menu} aria-label="Navigation principale" className={styles.nav}>
          <Link
            to="/"
            className={styles.navLink}
            aria-current={isInCourse(pathname) ? 'true' : undefined}
          >
            {editorial.navigation.course}
          </Link>
          {NAV_ITEMS.map(({ to, label }) => (
            <NavLink key={to} to={to} className={styles.navLink}>
              {label}
            </NavLink>
          ))}
        </nav>
        <SiteSearch className={styles.search} />
        <button
          type="button"
          className={`lx-touche lx-touche--sombre ${styles.displayButton}`}
          onClick={() => dialog.current?.showModal()}
        >
          <SlidersIcon className={styles.displayIcon} />
          Affichage
        </button>
      </div>
      <PreferencesDialog ref={dialog} />
    </header>
  );
}
