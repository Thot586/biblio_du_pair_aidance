import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { editorial } from '@/content/editorial';
import { router } from './router';

export function start(root: HTMLElement): void {
  // La page est construite avec le titre du fichier du dépôt : le contenu chargé passe devant.
  const { browserTitle, browserDescription } = editorial.pageMetadata;
  document.title = browserTitle;
  document.querySelector('meta[name="description"]')?.setAttribute('content', browserDescription);

  root.replaceChildren();
  createRoot(root).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
}
