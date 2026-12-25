import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import contenu from './src/content/editorial.json';
import defaults from './src/content/editorial.defaults.json';

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://fichiers.fenohasina.fr",
  "font-src 'self'",
  "connect-src 'self' https://api.crossref.org https://espace.fenohasina.fr",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

/** Ajoutée au build seulement : le serveur de développement a besoin de scripts en ligne. */
function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
        injectTo: 'head-prepend',
      },
    ],
  };
}

const entitesHtml: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

function metadataEditoriale(): Plugin {
  return {
    name: 'metadata-editoriale',
    transformIndexHtml(html) {
      const metadata = (
        'pageMetadata' in contenu ? contenu.pageMetadata : defaults.pageMetadata
      ) as typeof defaults.pageMetadata;
      const { browserTitle, browserDescription } = metadata;
      const echappe = (texte: string) =>
        texte.replace(/[&<>"]/gu, (signe) => entitesHtml[signe] ?? signe);
      return html
        .replace('%TITRE_EDITORIAL%', () => echappe(browserTitle))
        .replace('%DESCRIPTION_EDITORIALE%', () => echappe(browserDescription));
    },
  };
}

export default defineConfig({
  base: '/biblio_du_pair_aidance/',
  plugins: [react(), metadataEditoriale(), contentSecurityPolicy()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
