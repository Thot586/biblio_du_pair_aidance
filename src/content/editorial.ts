import contenu from './editorial.json';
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

// Le contrôle du JSON intervient avant le build. Les données ne sont jamais exécutées.
type EditorialAdditions = {
  toolContent: typeof defaults.toolContent;
  pageBlocks: Record<keyof typeof defaults.pageBlocks, readonly Block[]>;
  pageMetadata: typeof defaults.pageMetadata;
  sceneVisuals: typeof defaults.sceneVisuals;
};

export const editorial: EditorialContent & EditorialAdditions = {
  ...defaults,
  ...(contenu as EditorialContent & Partial<EditorialAdditions>),
};
