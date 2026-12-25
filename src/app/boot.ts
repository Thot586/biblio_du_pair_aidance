import { chooseContent } from '@/content/chosen';
import { isPreviewFrame, loadContent } from '@/content/loadContent';

/** Avant ce délai, un message ne ferait que clignoter. */
export const ANNOUNCE_AFTER_MS = 600;
export const DRAFT_LATE_AFTER_MS = 10_000;

function showFailure(root: HTMLElement, preview: boolean): void {
  const box = document.createElement('div');
  box.className = 'boot';
  box.setAttribute('role', 'alert');
  const title = document.createElement('h1');
  title.textContent = preview
    ? 'Le brouillon ne peut pas s’afficher'
    : 'Cette page n’a pas pu s’afficher';
  const text = document.createElement('p');
  text.textContent = preview
    ? 'Il manque une partie du contenu. Complétez le brouillon dans le portail, puis ouvrez de nouveau l’aperçu.'
    : 'Rechargez la page. Votre progression est conservée.';
  box.append(title, text);
  root.replaceChildren(box);
}

/** Choisit le contenu, puis importe l'application : elle le lit dès son import. */
export async function boot(root: HTMLElement, importApp = () => import('./start')): Promise<void> {
  const preview = isPreviewFrame();
  // La zone est posée vide : un lecteur d'écran n'annonce que ce qui y est écrit ensuite.
  const status = document.createElement('p');
  status.className = 'boot';
  status.setAttribute('role', 'status');
  root.replaceChildren(status);

  const announce = (text: string, delay: number) =>
    window.setTimeout(() => {
      status.textContent = text;
    }, delay);
  const timers = [
    announce(preview ? 'En attente du brouillon.' : 'Chargement de la page.', ANNOUNCE_AFTER_MS),
  ];
  if (preview) {
    timers.push(
      announce('Le brouillon n’arrive pas. Rechargez la page du portail.', DRAFT_LATE_AFTER_MS),
    );
  }

  try {
    const { content, draft } = await loadContent();
    if (!content) {
      showFailure(root, preview);
      return;
    }
    chooseContent(content, { draft });
    const { start } = await importApp();
    start(root);
  } catch (error) {
    console.error(error);
    showFailure(root, preview);
  } finally {
    timers.forEach((timer) => window.clearTimeout(timer));
  }
}
