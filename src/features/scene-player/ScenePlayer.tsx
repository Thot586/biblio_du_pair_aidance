import { useEffect, useId, useRef, useState } from 'react';
import { frenchSpacing } from '@/shared/lib/text';
import { InlineText } from '@/shared/ui/InlineText';
import { stripInline } from '@/shared/ui/inlineText/parseInline';
import { MoreDetails } from '@/shared/ui/MoreDetails';
import { sceneVideo } from '@/scenes/videos';
import { isSpeechAvailable, speak, stopSpeaking } from './speech';
import { approximateDuration } from './timing';
import type { SceneDefinition } from './types';
import { useScenePlayer } from './useScenePlayer';
import styles from './ScenePlayer.module.css';

const SPEEDS = [0.75, 1, 1.25, 1.5] as const;

function megabytes(bytes: number): string {
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(bytes / 1e6)} Mo`;
}

function useFullscreen(target: React.RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(false);
  const available = typeof document !== 'undefined' && document.fullscreenEnabled === true;

  useEffect(() => {
    if (!available) return undefined;
    const onChange = () => setActive(document.fullscreenElement === target.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [available, target]);

  const toggle = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void target.current?.requestFullscreen();
  };

  return { available, active, toggle };
}

export function ScenePlayer({ scene }: { scene: SceneDefinition }) {
  const { state, frame, dispatch, isRunning, durations, stepProgress } = useScenePlayer(
    scene.steps,
  );
  const [soundOn, setSoundOn] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const fullscreen = useFullscreen(figure);
  const speedFieldId = useId();
  const { Visual, steps } = scene;
  const lastStep = steps.length - 1;
  const caption = steps[state.step]?.caption ?? '';
  const video = sceneVideo(scene.id);
  const isPoster = state.status === 'poster';
  const isEnded = state.status === 'ended';
  const totalMs = durations.reduce((sum, duration) => sum + duration, 0);

  useEffect(() => {
    if (!soundOn || !isRunning) {
      stopSpeaking();
      dispatch({ type: 'setHeld', held: false });
      return undefined;
    }
    dispatch({ type: 'setHeld', held: true });
    speak(stripInline(caption), state.speed, () => dispatch({ type: 'setHeld', held: false }));
    return stopSpeaking;
  }, [soundOn, isRunning, caption, state.speed, dispatch]);

  const playLabel = isRunning ? 'Pause' : isEnded ? 'Revoir' : 'Lecture';
  const play = () => dispatch({ type: 'toggle' });

  return (
    <figure
      ref={figure}
      className={`lx-carte ${styles.player}`}
      data-fullscreen={fullscreen.active || undefined}
      aria-label={`Animation : ${scene.title}`}
    >
      <div className={styles.head}>
        <figcaption className={styles.title}>{frenchSpacing(scene.title)}</figcaption>
        <p className={styles.legend}>
          <InlineText text={scene.legend} />
          {scene.note && <span className={styles.note}> {frenchSpacing(scene.note)}</span>}
        </p>
      </div>

      <div className={styles.screen}>
        {isPoster ? (
          <button
            type="button"
            className={`lx-touche lx-touche--petite ${styles.posterBar}`}
            onClick={play}
            aria-label={`Lancer l’animation pas à pas, en ${steps.length} étapes`}
          >
            <span className={styles.posterIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M7 4v16l13-8z" />
              </svg>
            </span>
            Pas à pas, en {steps.length} étapes
          </button>
        ) : (
          <ol className={styles.steps} aria-label="Étapes de l’animation">
            {steps.map((step, index) => {
              const done = isEnded || (!isPoster && index < state.step);
              const current = !isPoster && !isEnded && index === state.step;
              return (
                <li key={step.caption}>
                  <button
                    type="button"
                    className={styles.step}
                    aria-label={`Étape ${index + 1} sur ${steps.length}`}
                    aria-current={current ? 'step' : undefined}
                    onClick={() => dispatch({ type: 'goTo', step: index })}
                  >
                    <span className={styles.track}>
                      <span
                        className={styles.fill}
                        style={{ inlineSize: `${(done ? 1 : current ? stepProgress : 0) * 100}%` }}
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        )}
        <div className={styles.stage}>
          <Visual step={frame.step} progress={frame.progress} />
        </div>
      </div>

      {/* À la fin, l'image complète reste visible, et la conclusion s'affiche dessous. */}
      <div className={styles.subtitle} data-ended={isEnded || undefined}>
        <p className={styles.counter}>
          {isPoster
            ? `Durée : ${approximateDuration(totalMs)}`
            : isEnded
              ? 'À retenir'
              : `Étape ${state.step + 1} sur ${steps.length}`}
        </p>
        <p className={styles.caption} aria-live="polite">
          {isPoster ? null : <InlineText text={isEnded ? scene.conclusion : caption} />}
        </p>
      </div>

      <div className={styles.controls}>
        <div className={styles.transport}>
          <button
            type="button"
            className={`lx-touche ${styles.iconButton}`}
            aria-label="Étape précédente"
            disabled={isPoster || state.step === 0}
            onClick={() => dispatch({ type: 'previous' })}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 5h2.5v14H6zM19 5v14L9 12z" />
            </svg>
          </button>
          <button
            type="button"
            className={`lx-touche lx-touche--pleine ${styles.playButton}`}
            onClick={play}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {isRunning ? (
                <path d="M6 5h4.5v14H6zM13.5 5H18v14h-4.5z" />
              ) : (
                <path d="M7 4v16l13-8z" />
              )}
            </svg>
            {playLabel}
          </button>
          <button
            type="button"
            className={`lx-touche ${styles.iconButton}`}
            aria-label="Étape suivante"
            disabled={!isPoster && state.step === lastStep}
            onClick={() => dispatch({ type: 'next' })}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15.5 5H18v14h-2.5zM5 5v14l10-7z" />
            </svg>
          </button>
        </div>

        <div className={styles.options}>
          <label className={styles.speed} htmlFor={speedFieldId}>
            <span className="visually-hidden">Vitesse de l’animation</span>
            <select
              id={speedFieldId}
              className="lx-champ"
              value={state.speed}
              onChange={(event) =>
                dispatch({ type: 'setSpeed', speed: Number(event.target.value) })
              }
            >
              {SPEEDS.map((speed) => (
                <option key={speed} value={speed}>
                  {`${String(speed).replace('.', ',')} ×`}
                </option>
              ))}
            </select>
          </label>

          {isSpeechAvailable() && (
            <button
              type="button"
              className={`lx-touche ${styles.textButton}`}
              aria-pressed={soundOn}
              onClick={() => setSoundOn((on) => !on)}
            >
              Écouter
            </button>
          )}

          {fullscreen.available && (
            <button
              type="button"
              className={`lx-touche ${styles.textButton}`}
              onClick={fullscreen.toggle}
            >
              {fullscreen.active ? 'Quitter le plein écran' : 'Plein écran'}
            </button>
          )}

          {video && (
            <a className={styles.download} href={video.url} download>
              {`Télécharger la vidéo (MP4, ${megabytes(video.bytes)})`}
              <span className="visually-hidden"> : {scene.title}</span>
            </a>
          )}
        </div>
      </div>

      <div className={styles.transcript}>
        <MoreDetails title="Lire tout le texte de l’animation">
          <p>
            <InlineText text={scene.legend} />
            {scene.note && ` ${scene.note}`}
          </p>
          <ol>
            {steps.map((step) => (
              <li key={step.caption}>
                <InlineText text={step.caption} />
              </li>
            ))}
          </ol>
          <p>
            <strong>À retenir :</strong> <InlineText text={scene.conclusion} />
          </p>
        </MoreDetails>
      </div>
    </figure>
  );
}
