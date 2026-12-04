import { stripInline } from '@/shared/ui/inlineText/parseInline';
import type { SceneStep } from './types';

/** Le temps de regarder le dessin, puis de lire le sous-titre sans se presser. */
const LOOK_MS = 1500;
const PER_CHARACTER_MS = 65;
const MINIMUM_MS = 3500;

/** Un sous-titre long reste affiché plus longtemps qu'un court. */
export function stepDurationMs(step: SceneStep): number {
  const reading = LOOK_MS + stripInline(step.caption).length * PER_CHARACTER_MS;
  return Math.max(MINIMUM_MS, step.durationMs ?? 0, reading);
}

/** « environ 45 secondes », arrondi à cinq secondes près. */
export function approximateDuration(totalMs: number): string {
  const seconds = Math.max(5, Math.round(totalMs / 5000) * 5);
  if (seconds < 60) return `environ ${seconds} secondes`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest ? `environ ${minutes} min ${rest} s` : `environ ${minutes} min`;
}
