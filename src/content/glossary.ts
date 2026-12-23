import { compareFrench } from '@/shared/lib/text';
import { editorial } from './editorial';
import type { GlossaryEntry } from './types';

export const glossary: readonly GlossaryEntry[] = [...editorial.glossary].sort((a, b) =>
  compareFrench(a.term, b.term),
);

export function findGlossaryEntry(id: string): GlossaryEntry | undefined {
  return glossary.find((entry) => entry.id === id);
}
