import type { ComponentType } from 'react';
import type { SceneId } from '@/content/types';

/** Position dans une animation : `progress` va de 0 à 1 à l'intérieur de l'étape. */
export interface SceneFrame {
  step: number;
  progress: number;
}

export interface SceneStep {
  /** Le sous-titre de l'étape, lu par le bouton Écouter. Accepte `[[terme]]`. */
  caption: string;
  /** Durée minimale, seulement quand le dessin demande plus de temps que la lecture du texte. */
  durationMs?: number;
}

/**
 * Une animation se comprend seule, sans la leçon autour : la question qu'elle traite, comment lire
 * le dessin, ses étapes, et ce qu'il faut en retenir.
 */
export interface SceneDefinition {
  id: SceneId;
  /** La question que traite l'animation. */
  title: string;
  /** Comment lire le dessin : formes, couleurs, repères. */
  legend: string;
  /** Le statut de ce qui est montré : cas fictif, écran simplifié, chiffres illustratifs. */
  note?: string;
  steps: SceneStep[];
  /** Le message à retenir, affiché à la fin. */
  conclusion: string;
  /** Une scène dessine une image à partir de la position : mêmes entrées, même image. */
  Visual: ComponentType<SceneFrame>;
}
