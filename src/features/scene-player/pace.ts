import { createStore } from '@/shared/lib/createStore';

/** Le rythme choisi pour les animations. « step » : la lecture s'arrête après chaque étape. */
export type Pace = 'slow' | 'normal' | 'fast' | 'step';

export const PACES: readonly Pace[] = ['slow', 'normal', 'fast', 'step'];

export const PACE_SPEEDS: Record<Pace, number> = { slow: 0.75, normal: 1, fast: 1.5, step: 1 };

export const PACE_LABELS: Record<Pace, string> = {
  slow: 'Lent',
  normal: 'Normal',
  fast: 'Rapide',
  step: 'Une étape à la fois',
};

export const PACE_STORAGE_KEY = 'biblio-du:lecteur:v1';

/** Le choix vaut pour toutes les animations, et reste sur l'appareil. */
export const paceStore = createStore<{ pace: Pace }>(PACE_STORAGE_KEY, { pace: 'normal' });

/** Ce qui est lu dans le navigateur peut être ancien ou abîmé : une valeur inconnue vaut « normal ». */
export function toPace(stored: unknown): Pace {
  const value = (stored as { pace?: unknown } | null | undefined)?.pace;
  return PACES.find((pace) => pace === value) ?? 'normal';
}
