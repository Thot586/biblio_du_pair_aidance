import { render } from '@testing-library/react';
import type { SceneId } from '@/content/types';
import { STAGE } from '@/features/scene-player/kit';
import { stripInline } from '@/shared/ui/inlineText/parseInline';
import { sceneLoaders } from './registry';

const SCENE_IDS = Object.keys(sceneLoaders) as SceneId[];

/** Sur un téléphone de 360 px, la scène prend toute la largeur : 22 y fait 12 px. */
const MINIMUM_TEXT_SIZE = 22;
/** Largeur moyenne d'un caractère, rapportée à la taille du texte. */
const CHARACTER_WIDTH = 0.5;

function textBounds(element: SVGTextElement): { left: number; right: number } {
  const x = Number(element.getAttribute('x'));
  const size = Number(element.getAttribute('font-size'));
  const width = (element.textContent ?? '').length * size * CHARACTER_WIDTH;
  const anchor = element.getAttribute('text-anchor');
  if (anchor === 'middle') return { left: x - width / 2, right: x + width / 2 };
  if (anchor === 'end') return { left: x - width, right: x };
  return { left: x, right: x + width };
}

describe.each(SCENE_IDS)('l’animation %s', (id) => {
  it('a un scénario complet et lisible', async () => {
    const { default: scene } = await sceneLoaders[id]();
    expect(scene.id).toBe(id);
    expect(scene.steps.length).toBeGreaterThanOrEqual(3);
    for (const step of scene.steps) {
      expect(stripInline(step.caption).length).toBeLessThanOrEqual(150);
    }
    expect(new Set(scene.steps.map((step) => step.caption)).size).toBe(scene.steps.length);
  });

  it('se comprend seule : une question, une légende et ce qu’il faut retenir', async () => {
    const { default: scene } = await sceneLoaders[id]();
    expect(scene.title.trim().endsWith('?'), 'titre en forme de question').toBe(true);
    expect(stripInline(scene.legend).length).toBeGreaterThan(10);
    expect(stripInline(scene.conclusion).length).toBeGreaterThan(10);
    expect(stripInline(scene.conclusion).length).toBeLessThanOrEqual(120);
    if (scene.steps.some((step) => /\bSam\b/.test(step.caption))) {
      expect(scene.note ?? '', 'Sam est signalé comme un cas fictif').toMatch(/cas fictif/);
    }
  });

  it('se dessine à chaque étape, sans texte trop petit ni débordement', async () => {
    const { default: scene } = await sceneLoaders[id]();
    const { Visual } = scene;
    const faults = new Set<string>();

    scene.steps.forEach((_, step) => {
      for (const progress of [0, 0.5, 1]) {
        const { container, unmount } = render(<Visual step={step} progress={progress} />);
        container.querySelectorAll('text').forEach((element) => {
          const label = `étape ${step + 1} : ${element.textContent}`;
          const size = Number(element.getAttribute('font-size'));
          if (size < MINIMUM_TEXT_SIZE) {
            faults.add(`${label} (taille ${size})`);
          }
          // Une image de transition peut glisser depuis l'extérieur : on contrôle l'image finale.
          if (progress === 1) {
            const { left, right } = textBounds(element);
            if (left < 0 || right > STAGE.width) faults.add(`${label} (déborde)`);
          }
        });
        unmount();
      }
    });

    expect([...faults]).toEqual([]);
  });
});
