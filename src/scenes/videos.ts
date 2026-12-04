import type { SceneId } from '@/content/types';
import sizes from './videos.json';

/** Les vidéos MP4 rendues par `scripts/render-scenes.mjs`, avec leur poids en octets. */
const VIDEO_SIZES: Partial<Record<SceneId, number>> = sizes;

export interface SceneVideo {
  url: string;
  bytes: number;
}

export function sceneVideo(id: SceneId): SceneVideo | undefined {
  const bytes = VIDEO_SIZES[id];
  return bytes ? { url: `${import.meta.env.BASE_URL}videos/${id}.mp4`, bytes } : undefined;
}
