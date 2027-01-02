import { stripInline } from '@/shared/ui/inlineText/parseInline';
import type { SceneStep } from './types';

/** Le temps de regarder le dessin, puis de lire le sous-titre sans se presser. */
const LOOK_MS = 1500;
const PER_CHARACTER_MS = 65;
const MINIMUM_MS = 3500;
/** La règle du propriétaire : une seconde, puis les mots du sous-titre à 130 par minute. */
const SETTLE_MS = 1000;
const WORDS_PER_MINUTE = 130;

/** Un signe seul, comme « : » ou « ? », n'est pas un mot. */
export function countWords(text: string): number {
  return text.split(/\s+/).filter((part) => /[\p{L}\p{N}]/u.test(part)).length;
}

/** Un sous-titre long reste affiché plus longtemps qu'un court. */
export function stepDurationMs(step: SceneStep): number {
  const caption = stripInline(step.caption);
  const reading = LOOK_MS + caption.length * PER_CHARACTER_MS;
  const paced = SETTLE_MS + (countWords(caption) * 60_000) / WORDS_PER_MINUTE;
  return Math.max(MINIMUM_MS, step.durationMs ?? 0, reading, paced);
}

/** « environ 45 secondes », arrondi à cinq secondes près. */
export function approximateDuration(totalMs: number): string {
  const seconds = Math.max(5, Math.round(totalMs / 5000) * 5);
  if (seconds < 60) return `environ ${seconds} secondes`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest ? `environ ${minutes} min ${rest} s` : `environ ${minutes} min`;
}
