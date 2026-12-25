import { isDisplayable } from './checkShape';

/** Constante, jamais lue dans l'adresse de la page : n'importe qui peut écrire une adresse. */
export const PORTAL_ORIGIN = 'https://espace.fenohasina.fr';
export const PUBLICATION_URL = `${PORTAL_ORIGIN}/du/publication.json`;
/** Au-delà, le contenu du dépôt s'affiche : personne n'attend le portail. */
export const PUBLICATION_DELAY_MS = 3000;
export const MAX_BYTES = 1024 * 1024;

export interface LoadedContent {
  /** Absent seulement quand le brouillon reçu ne peut pas s'afficher. */
  content: object | undefined;
  draft: boolean;
}

/** La publication en ligne, ou rien : panne, délai passé, réponse inattendue. */
export async function readPublication(): Promise<object | undefined> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), PUBLICATION_DELAY_MS);
  try {
    const response = await fetch(PUBLICATION_URL, { credentials: 'omit', signal: abort.signal });
    if (!response.ok) return undefined;
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > MAX_BYTES) return undefined;
    const content: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return isDisplayable(content) ? content : undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

/** Le portail montre le brouillon dans un cadre. Hors d'un cadre, `?apercu=1` ne change rien. */
export function isPreviewFrame(): boolean {
  return (
    window.parent !== window && new URLSearchParams(window.location.search).get('apercu') === '1'
  );
}

/** Attend le brouillon. Seul un message du portail, envoyé par la page qui encadre, est lu. */
function waitForDraft(): Promise<unknown> {
  return new Promise((resolve) => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== PORTAL_ORIGIN || event.source !== window.parent) return;
      const data: unknown = event.data;
      if (typeof data !== 'object' || data === null) return;
      if (!('type' in data) || data.type !== 'du-apercu') return;
      window.removeEventListener('message', receive);
      resolve('contenu' in data ? data.contenu : undefined);
    };
    window.addEventListener('message', receive);
    window.parent.postMessage({ type: 'du-apercu-pret' }, PORTAL_ORIGIN);
  });
}

export async function loadContent(): Promise<LoadedContent> {
  if (isPreviewFrame()) {
    const draft = await waitForDraft();
    return { content: isDisplayable(draft) ? draft : undefined, draft: true };
  }
  // En développement et dans les essais, le portail n'est pas interrogé.
  const published = import.meta.env.DEV ? undefined : await readPublication();
  // Le fichier du dépôt ne se télécharge que si la publication manque.
  return { content: published ?? (await import('./editorial.json')).default, draft: false };
}
