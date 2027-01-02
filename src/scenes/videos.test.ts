import { editorial } from '@/content/editorial';
import type { SceneId } from '@/content/types';
import { sceneLoaders } from './registry';
import { fingerprint, sceneTexts, sceneVideo } from './videos';
import videos from './videos.json';

describe('la vidéo à télécharger', () => {
  const original = editorial.scenes.entonnoir;
  const replace = (next: typeof original) => {
    (editorial.scenes as Record<SceneId, typeof original>).entonnoir = next;
  };
  // Les vidéos disent les textes du portail, qui peuvent différer de ceux du dépôt.
  const recorded = videos.entonnoir.texts;
  beforeEach(() => {
    videos.entonnoir.texts = sceneTexts('entonnoir');
  });
  afterEach(() => {
    replace(original);
    videos.entonnoir.texts = recorded;
  });

  it('existe pour chaque animation', () => {
    expect(Object.keys(videos).sort()).toEqual(Object.keys(sceneLoaders).sort());
  });

  it('est proposée quand elle dit les textes de la page', () => {
    expect(sceneVideo('entonnoir')?.bytes).toBe(videos.entonnoir.bytes);
  });

  it('disparaît quand un sous-titre change', () => {
    const [first, ...rest] = original.steps;
    replace({ ...original, steps: [{ ...first, caption: 'Un autre sous-titre.' }, ...rest] });
    expect(sceneVideo('entonnoir')).toBeUndefined();
  });

  it('reste quand le portail range les mêmes textes dans un autre ordre', () => {
    const before = sceneTexts('entonnoir');
    replace(Object.fromEntries(Object.entries(original).reverse()) as unknown as typeof original);
    expect(sceneTexts('entonnoir')).toBe(before);
  });

  it('calcule une empreinte FNV-1a sur 32 bits', () => {
    expect(fingerprint('')).toBe('811c9dc5');
    expect(fingerprint('a')).toBe('e40c292c');
  });
});
