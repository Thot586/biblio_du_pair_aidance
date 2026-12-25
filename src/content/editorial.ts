import type contenu from './editorial.json';
import { chosenContent } from './chosen';
import defaults from './editorial.defaults.json';
import type { ContactPerson, ContactPlace } from './contacts';
import type { Shortcut } from './shortcuts';
import type { Credit } from './sources';
import type { Block, ExternalLinkData, GlossaryEntry, SceneId, Section, ToolId } from './types';
import type { SceneDefinition } from '@/features/scene-player/types';

type TextesOutil = { title: string; summary: string; aliases?: readonly string[] };
type TextesScene = Omit<SceneDefinition, 'id' | 'Visual'>;
type EditorialContent = Omit<
  typeof contenu,
  | 'schemaVersion'
  | 'sections'
  | 'contacts'
  | 'sources'
  | 'shortcuts'
  | 'glossary'
  | 'tools'
  | 'toolGroups'
  | 'scenes'
  | 'pages'
> & {
  schemaVersion: 1;
  sections: readonly Section[];
  contacts: { author: ContactPerson; places: readonly ContactPlace[] };
  sources: readonly Credit[];
  shortcuts: readonly Shortcut[];
  glossary: readonly GlossaryEntry[];
  tools: Record<ToolId, TextesOutil>;
  toolGroups: readonly { title: string; tools: readonly ToolId[] }[];
  scenes: Record<SceneId, TextesScene>;
  pages: Omit<typeof contenu.pages, 'help'> & {
    help: Omit<typeof contenu.pages.help, 'universityLinks'> & {
      universityLinks: readonly ExternalLinkData[];
    };
  };
};

// `editorial.json` ne donne ici que les types. Les valeurs sont choisies au démarrage (`chosen.ts`) :
// publication du portail, brouillon de l'aperçu ou fichier du dépôt. Elles ne sont jamais exécutées.
type EditorialAdditions = {
  toolContent: typeof defaults.toolContent;
  pageBlocks: Record<keyof typeof defaults.pageBlocks, readonly Block[]>;
  pageMetadata: typeof defaults.pageMetadata;
  sceneVisuals: typeof defaults.sceneVisuals;
};

export const editorial: EditorialContent & EditorialAdditions = {
  ...defaults,
  ...(chosenContent() as EditorialContent & Partial<EditorialAdditions>),
};
