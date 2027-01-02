import { Suspense, use, useEffect, useMemo, useState } from 'react';
import type { SceneId } from '@/content/types';
import { approximateDuration, stepDurationMs } from '@/features/scene-player/timing';
import type { SceneDefinition } from '@/features/scene-player/types';
import { sceneLoaders } from '@/scenes/registry';
import { sceneTexts } from '@/scenes/videos';
import { frenchSpacing } from '@/shared/lib/text';
import { InlineText } from '@/shared/ui/InlineText';
import styles from './SceneVideoPage.module.css';

/** L'affiche, puis la conclusion, restent assez longtemps pour servir d'image d'ouverture et de fin. */
const POSTER_MS = 3000;
const END_MS = 5000;

/** L'étape montrée à un instant de la vidéo, et où elle en est. */
function frameAt(timeMs: number, durations: readonly number[]) {
  let start = POSTER_MS;
  for (const [step, duration] of durations.entries()) {
    if (timeMs < start + duration) return { step, progress: (timeMs - start) / duration };
    start += duration;
  }
  return { step: durations.length - 1, progress: 1 };
}

declare global {
  interface Window {
    sceneVideo?: { durationMs: number; texts: string; show: (timeMs: number) => void };
  }
}

function Video({ scene }: { scene: SceneDefinition }) {
  const durations = useMemo(() => scene.steps.map(stepDurationMs), [scene]);
  const stepsMs = durations.reduce((sum, duration) => sum + duration, 0);
  const [timeMs, setTimeMs] = useState(0);

  useEffect(() => {
    window.sceneVideo = {
      durationMs: POSTER_MS + stepsMs + END_MS,
      texts: sceneTexts(scene.id),
      show: setTimeMs,
    };
    return () => {
      delete window.sceneVideo;
    };
  }, [scene.id, stepsMs]);

  const lastStep = scene.steps.length - 1;
  const isPoster = timeMs < POSTER_MS;
  const isEnded = timeMs >= POSTER_MS + stepsMs;
  const { step, progress } =
    isPoster || isEnded ? { step: lastStep, progress: 1 } : frameAt(timeMs, durations);
  const { Visual } = scene;

  return (
    <div id="video" className={styles.video}>
      <header className={styles.head}>
        <p className={styles.title}>{frenchSpacing(scene.title)}</p>
        <p className={styles.legend}>
          <InlineText text={scene.legend} />
          {scene.note && <span className={styles.note}> {frenchSpacing(scene.note)}</span>}
        </p>
      </header>
      <div className={styles.left}>
        {isPoster ? (
          <p className={styles.badge}>
            <span className={styles.badgeIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M7 4v16l13-8z" />
              </svg>
            </span>
            Pas à pas, en {scene.steps.length} étapes
          </p>
        ) : (
          <ol className={styles.steps}>
            {scene.steps.map((item, index) => (
              <li key={item.caption}>
                <span
                  style={{
                    inlineSize: `${(isEnded || index < step ? 1 : index === step ? progress : 0) * 100}%`,
                  }}
                />
              </li>
            ))}
          </ol>
        )}
        <div className={styles.stage}>
          <Visual step={step} progress={progress} />
        </div>
      </div>
      <div className={styles.right} data-ended={isEnded || undefined}>
        <p className={styles.counter}>
          {isPoster
            ? `Durée : ${approximateDuration(stepsMs + POSTER_MS + END_MS)}`
            : isEnded
              ? 'À retenir'
              : `Étape ${step + 1} sur ${scene.steps.length}`}
        </p>
        {!isPoster && (
          <p className={styles.caption}>
            <InlineText text={isEnded ? scene.conclusion : (scene.steps[step]?.caption ?? '')} />
          </p>
        )}
      </div>
    </div>
  );
}

/** La promesse doit survivre aux rendus suspendus, sinon le chargement recommence sans fin. */
const loadedScenes = new Map<SceneId, Promise<SceneDefinition>>();

function loadScene(id: SceneId): Promise<SceneDefinition> {
  const known = loadedScenes.get(id);
  if (known) return known;
  const loading = sceneLoaders[id]().then((module) => module.default);
  loadedScenes.set(id, loading);
  return loading;
}

function Loaded({ id }: { id: SceneId }) {
  return <Video scene={use(loadScene(id))} />;
}

/**
 * Image de la vidéo d'une animation, en développement seulement : `scripts/render_scenes.py` la
 * filme image par image avec `window.sceneVideo.show(temps)`.
 */
export function SceneVideoPage() {
  const id = new URLSearchParams(window.location.search).get('scene') as SceneId | null;
  if (!id || !sceneLoaders[id]) return <p>Animation inconnue.</p>;
  return (
    <Suspense fallback={<p>Chargement.</p>}>
      <Loaded id={id} />
    </Suspense>
  );
}
