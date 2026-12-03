import { compareFrench } from '@/shared/lib/text';
import entries from './data/glossaire.json';
import { normalize } from './load';
import type { GlossaryEntry } from './types';

/**
 * `definition` s'affiche au survol, `detail` au clic.
 * `forms` liste les façons d'écrire le terme : un test vérifie qu'une leçon qui les emploie
 * propose bien l'explication au moins une fois.
 */
const ENTRIES = normalize(entries) as readonly GlossaryEntry[];

export const glossary: readonly GlossaryEntry[] = [...ENTRIES].sort((a, b) =>
  compareFrench(a.term, b.term),
);

export function findGlossaryEntry(id: string): GlossaryEntry | undefined {
  return glossary.find((entry) => entry.id === id);
}
