import { useLayoutEffect, useRef, type MouseEvent } from 'react';
import { Outlet, ScrollRestoration, useLocation, useNavigationType } from 'react-router';
import { isDraft } from '@/content/chosen';
import { Footer } from './Footer';
import { Header } from './Header';
import { ScreenByScreen } from './ScreenByScreen';
import styles from './RootLayout.module.css';

interface ReadingPosition {
  y: number;
  openDetails: number[];
  focus: number;
}

function readingControls(content: HTMLElement): HTMLElement[] {
  return Array.from(content.querySelectorAll<HTMLElement>('a[href], button, summary')).filter(
    (element) => !element.closest('[data-term-popup]'),
  );
}

export function RootLayout() {
  const { pathname, search, key } = useLocation();
  const navigationType = useNavigationType();
  const address = `${pathname}${search}`;
  const main = useRef<HTMLElement>(null);
  const previousAddress = useRef(address);
  const readingPositions = useRef(new Map<string, ReadingPosition>());

  function rememberReadingPosition(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    const link = (event.target as Element).closest('a[href]');
    const content = main.current;
    if (
      !(link instanceof HTMLAnchorElement) ||
      !content ||
      link.target ||
      link.hasAttribute('download')
    )
      return;
    if (
      link.origin !== window.location.origin ||
      link.pathname !== window.location.pathname ||
      !link.hash.startsWith('#/')
    )
      return;
    const origin =
      link.closest('[data-term-popup]')?.parentElement?.querySelector('button') ?? link;
    readingPositions.current.set(key, {
      y: window.scrollY,
      openDetails: Array.from(content.querySelectorAll('details')).flatMap((detail, index) =>
        detail.open ? [index] : [],
      ),
      focus: readingControls(content).indexOf(origin as HTMLElement),
    });
  }

  // Un retour rétablit les volets avant de rendre la place et le focus à l'appel.
  useLayoutEffect(() => {
    if (previousAddress.current === address) return;
    previousAddress.current = address;
    const content = main.current;
    if (!content) return;
    const saved = navigationType === 'POP' ? readingPositions.current.get(key) : undefined;
    if (!saved) {
      content.focus({ preventScroll: true });
      return;
    }
    const open = new Set(saved.openDetails);
    content.querySelectorAll('details').forEach((detail, index) => {
      detail.open = open.has(index);
    });
    const focus = readingControls(content)[saved.focus] ?? content;
    focus.focus({ preventScroll: true });
    window.scrollTo({ top: saved.y, behavior: 'instant' });
  }, [address, key, navigationType]);

  return (
    <div className={styles.page} onClickCapture={rememberReadingPosition}>
      <a
        className={styles.skipLink}
        href="#contenu"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        Aller au contenu
      </a>
      {isDraft() && <p className={styles.draft}>Aperçu du brouillon</p>}
      <Header />
      <main id="contenu" ref={main} tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <Footer />
      <ScreenByScreen />
      <ScrollRestoration />
    </div>
  );
}
