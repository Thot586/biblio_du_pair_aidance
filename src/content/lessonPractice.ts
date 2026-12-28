import practice from './lesson-practice.json';
import type { Lesson, LessonKey } from './types';

interface Practice {
  objectif: string;
  question: string;
  correction: string;
}

const defaults: Partial<Record<LessonKey, Practice>> = practice;

/**
 * Une leçon publiée peut remplacer l’activité avec les blocs éditoriaux existants.
 * Le titre « Vérifier en pratique » marque ce remplacement, sans nouveau champ
 * dans le format partagé avec le portail.
 */
export function practiceFor(key: LessonKey, lesson: Lesson): Practice | undefined {
  const hasPractice = lesson.blocks.some(
    (block) => block.kind === 'heading' && block.text === 'Vérifier en pratique',
  );
  return hasPractice ? undefined : defaults[key];
}
