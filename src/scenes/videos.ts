import { editorial } from '@/content/editorial';
import type { SceneId } from '@/content/types';
import videos from './videos.json';

/** Les vidéos MP4 rendues par `scripts/render_scenes.py` : leur poids et l'empreinte de leurs textes. */
const VIDEOS: Partial<Record<SceneId, { bytes: number; texts: string }>> = videos;

export interface SceneVideo {
  url: string;
  bytes: number;
}

/** Les clés triées à tous les niveaux : le portail peut les rendre dans un autre ordre. */
function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value === null || typeof value !== 'object') return value;
  const record = value as Record<string, unknown>;
  return Object.fromEntries(
    Object.keys(record)
      .sort()
      .map((key) => [key, sortKeys(record[key])]),
  );
}

/** FNV-1a sur 32 bits, en hexadécimal. */
export function fingerprint(text: string): string {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(text)) {
    hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

/** L'empreinte des textes affichés par une animation, sous-titres et mots du dessin. */
export function sceneTexts(id: SceneId): string {
  const visuals = (editorial.sceneVisuals as Partial<Record<SceneId, unknown>>)[id];
  return fingerprint(JSON.stringify(sortKeys([editorial.scenes[id], visuals ?? null])));
}

/** La vidéo n'est proposée que si elle dit les mêmes textes que la page. */
export function sceneVideo(id: SceneId): SceneVideo | undefined {
  const video = VIDEOS[id];
  if (!video || video.texts !== sceneTexts(id)) return undefined;
  return { url: `${import.meta.env.BASE_URL}videos/${id}.mp4`, bytes: video.bytes };
}
