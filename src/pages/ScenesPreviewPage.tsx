import { Suspense, use } from 'react';
import type { SceneId } from '@/content/types';
import type { SceneDefinition } from '@/features/scene-player/types';
import { sceneLoaders } from '@/scenes/registry';

const IDS = Object.keys(sceneLoaders) as SceneId[];
const allScenes = Promise.all(IDS.map((id) => sceneLoaders[id]().then((module) => module.default)));

function Thumbnail({
  scene,
  step,
  width,
}: {
  scene: SceneDefinition;
  step: number;
  width: number;
}) {
  const { Visual } = scene;
  return (
    <figure style={{ margin: 0, width }}>
      <figcaption style={{ fontSize: 14 }}>
        {scene.id}, étape {step + 1} sur {scene.steps.length}
      </figcaption>
      <Visual step={step} progress={1} />
    </figure>
  );
}

function Sheet() {
  const scenes = use(allScenes);
  const params = new URLSearchParams(window.location.search);
  const page = params.get('etape');
  const only = params.get('scene');
  const width = Number(params.get('largeur') ?? 340);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {scenes
        .filter((scene) => !only || scene.id === only)
        .flatMap((scene) => {
          const last = scene.steps.length - 1;
          const steps =
            page === 'toutes'
              ? scene.steps.map((_, index) => index)
              : [page === 'milieu' ? Math.floor(last / 2) : last];
          return steps.map((step) => (
            <Thumbnail key={`${scene.id}-${step}`} scene={scene} step={step} width={width} />
          ));
        })}
    </div>
  );
}

/**
 * Planche de contrôle, en développement seulement : toutes les animations à taille de téléphone.
 * `?scene=pubmed&etape=toutes&largeur=640` montre chaque étape d'une animation, en taille réelle.
 */
export function ScenesPreviewPage() {
  return (
    <Suspense fallback={<p>Chargement.</p>}>
      <Sheet />
    </Suspense>
  );
}
