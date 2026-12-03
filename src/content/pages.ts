import data from './data/pages.json';
import { normalize } from './load';
import type { ExternalLinkData, InlineText } from './types';

export interface Shortcut {
  label: string;
  to: string;
}

interface PageTexts {
  home: {
    lead: InlineText;
    shortcutsTitle: string;
    courseTitle: string;
    courseIntro: InlineText;
    /** Les situations les plus fréquentes, écrites comme on se les dit à soi-même. */
    shortcuts: Shortcut[];
  };
  help: {
    intro: InlineText;
    university: { title: string; text: InlineText; links: ExternalLinkData[] };
  };
  about: { credits: InlineText };
  sources: { intro: InlineText };
  glossary: { intro: InlineText };
  resources: { intro: InlineText };
}

/** Les phrases fixes des pages, modifiables dans l'éditeur comme le reste du contenu. */
export const PAGE_TEXTS = normalize(data) as PageTexts;
