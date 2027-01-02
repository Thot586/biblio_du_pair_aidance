import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/features/preferences/usePrefersReducedMotion';
import { frenchSpacing, pluralize } from '@/shared/lib/text';
import { InlineText } from '@/shared/ui/InlineText';
import { stripInline } from '@/shared/ui/inlineText/parseInline';
import { MoreDetails } from '@/shared/ui/MoreDetails';
import { sceneVideo } from '@/scenes/videos';
import { type Pace, PACE_LABELS, PACE_SPEEDS, PACES, paceStore } from './pace';
import { isSpeechAvailable, speak, stopSpeaking } from './speech';
import { approximateDuration } from './timing';
import type { SceneDefinition } from './types';
import { useScenePlayer } from './useScenePlayer';
import styles from './ScenePlayer.module.css';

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

/** Prévient quand l'écran du lecteur est entièrement sorti de la fenêtre. */
function useLeaving(target: React.RefObject<HTMLElement | null>, onLeave: () => void) {
  useEffect(() => {
    const element = target.current;
    if (!element || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (entries.at(-1)?.isIntersecting === false) onLeave();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target, onLeave]);
}

/** Amène le dessin sous la barre du haut, si le dessin ou les touches ne se voient pas en entier. */
function bringIntoView(screen: HTMLElement, transport: HTMLElement, calm: boolean) {
  if (document.fullscreenElement) return;
  const bar =
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--barre-haut')) || 0;
  const hidden =
    screen.getBoundingClientRect().top < bar ||
    transport.getBoundingClientRect().bottom > window.innerHeight;
  // Le socle réserve la place de la barre (`scroll-padding-top`) : rien à compter ici.
  if (hidden) screen.scrollIntoView?.({ block: 'start', behavior: calm ? 'instant' : 'smooth' });
}

export function ScenePlayer({ scene }: { scene: SceneDefinition }) {
  const { state, frame, dispatch, isRunning, durations, stepProgress, pace } = useScenePlayer(
    scene.steps,
  );
  const [soundOn, setSoundOn] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const screenBox = useRef<HTMLDivElement>(null);
  const transport = useRef<HTMLDivElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const fullscreen = useFullscreen(figure);
  const calm = usePrefersReducedMotion();
  const paceFieldId = useId();
  const pauseOnLeave = useCallback(() => dispatch({ type: 'pause' }), [dispatch]);
  useLeaving(screenBox, pauseOnLeave);
  const { Visual, steps, conclusion } = scene;
  const lastStep = steps.length - 1;
  const caption = steps[state.step]?.caption ?? '';
  const video = sceneVideo(scene.id);
  const isPoster = state.status === 'poster';
  const isEnded = state.status === 'ended';
  const totalMs = durations.reduce((sum, duration) => sum + duration, 0);
  const speed = PACE_SPEEDS[pace];
  const onLastStep = !isPoster && state.step === lastStep;

  useEffect(() => {
    if (!soundOn || !(isRunning || isEnded)) {
      stopSpeaking();
      dispatch({ type: 'setHeld', held: false });
      return undefined;
    }
    // La phrase coupée annonce sa fin après coup : elle ne doit pas libérer la suivante.
    let current = true;
    dispatch({ type: 'setHeld', held: isRunning });
    speak(stripInline(isEnded ? conclusion : caption), speed, () => {
      if (current) dispatch({ type: 'setHeld', held: false });
    });
    return () => {
      current = false;
      stopSpeaking();
    };
  }, [soundOn, isRunning, isEnded, caption, conclusion, speed, dispatch]);

  useEffect(() => {
    if (isPoster || !screenBox.current || !transport.current) return;
    bringIntoView(screenBox.current, transport.current, calm);
    // Une seule fois, au moment de quitter l'affiche.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPoster]);

  // Une touche qui devient inactive perdrait le focus : il passe à la touche principale.
  useLayoutEffect(() => {
    const focused = document.activeElement;
    if (focused instanceof HTMLButtonElement && focused.disabled) {
      if (transport.current?.contains(focused)) playButton.current?.focus();
    }
  }, [state.step, state.status]);

  useEffect(() => {
    const element = figure.current;
    if (!element) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.shiftKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('select, input, textarea, [contenteditable]')) return;
      event.preventDefault();
      dispatch({ type: event.key === 'ArrowLeft' ? 'previous' : 'next' });
    };
    element.addEventListener('keydown', onKey);
    return () => element.removeEventListener('keydown', onKey);
  }, [dispatch]);

  const playLabel = isRunning ? 'Pause' : isPoster ? 'Lecture' : isEnded ? 'Revoir' : 'Continuer';
  const play = () => dispatch({ type: 'toggle' });
  const toggleSound = () => {
    if (!soundOn) dispatch({ type: 'listen' });
    setSoundOn(!soundOn);
  };

  const stepCount = pluralize(steps.length, 'étape');
  const announce =
    pace === 'step' ? stepCount : `${stepCount}, ${approximateDuration(totalMs / speed)}`;
  const counter = isPoster
    ? announce
    : isEnded
      ? 'À retenir'
      : `Étape ${state.step + 1} sur ${steps.length}`;
  const legend = (
    <>
      <InlineText text={scene.legend} />
      {scene.note && <span className={styles.note}> {frenchSpacing(scene.note)}</span>}
    </>
  );

  return (
    <figure
      ref={figure}
      className={`lx-carte ${styles.player}`}
      data-fullscreen={fullscreen.active || undefined}
      aria-label={`Animation : ${scene.title}`}
    >
      <div className={styles.head}>
        <figcaption className={styles.title}>{frenchSpacing(scene.title)}</figcaption>
        <p className={styles.legend}>{legend}</p>
      </div>

      <div ref={screenBox} className={styles.screen}>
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
        {/* Un clic sur le dessin vaut la touche principale, qui fait la même chose au clavier. */}
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
        <div className={styles.stage} onClick={play}>
          <Visual step={frame.step} progress={frame.progress} />
        </div>
      </div>

      {/* À la fin, l'image complète reste visible, et la conclusion s'affiche dessous. */}
      <div className={styles.subtitle} data-ended={isEnded || undefined}>
        <div className={styles.slot}>
          {/* L'annonce de l'affiche peut prendre 2 lignes : sa place reste réservée ensuite. */}
          <p className={styles.announceSizer} aria-hidden="true">
            {announce}
          </p>
          <p className={styles.counter}>{counter}</p>
        </div>
        <div className={styles.slot}>
          {/* Tous les textes, cachés : la place du plus long est réservée, les touches ne bougent pas. */}
          {steps.map((step) => (
            <p key={step.caption} className={styles.sizer} aria-hidden="true">
              {frenchSpacing(stripInline(step.caption))}
            </p>
          ))}
          <p className={`${styles.sizer} ${styles.conclusionSizer}`} aria-hidden="true">
            {frenchSpacing(stripInline(conclusion))}
          </p>
          <p className={styles.caption} aria-live="polite">
            {isPoster ? null : <InlineText text={isEnded ? conclusion : caption} />}
          </p>
          {/* Petit écran : la légende occupe cette place sur l'affiche, et quitte la tête. */}
          <p className={styles.posterLegend} data-shown={isPoster || undefined}>
            {legend}
          </p>
        </div>
      </div>

      <div ref={transport} className={styles.transport} data-keep-clear>
        <div className={styles.transportRow}>
          <button
            type="button"
            className={`lx-touche ${styles.iconButton}`}
            aria-label="Étape précédente"
            aria-keyshortcuts="ArrowLeft"
            disabled={isPoster || (!isEnded && state.step === 0)}
            onClick={() => dispatch({ type: 'previous' })}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 5h2.5v14H6zM19 5v14L9 12z" />
            </svg>
          </button>
          <button
            ref={playButton}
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
            aria-label={onLastStep ? 'Voir ce qu’il faut retenir' : 'Étape suivante'}
            aria-keyshortcuts="ArrowRight"
            disabled={isEnded}
            onClick={() => dispatch({ type: 'next' })}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15.5 5H18v14h-2.5zM5 5v14l10-7z" />
            </svg>
          </button>
        </div>
      </div>

      <div className={styles.options} data-keep-clear>
        <div className={styles.pace}>
          <label htmlFor={paceFieldId}>Rythme</label>
          <select
            id={paceFieldId}
            className="lx-champ"
            value={pace}
            onChange={(event) => paceStore.set({ pace: event.target.value as Pace })}
          >
            {PACES.map((value) => (
              <option key={value} value={value}>
                {PACE_LABELS[value]}
              </option>
            ))}
          </select>
        </div>

        {isSpeechAvailable() && (
          <button
            type="button"
            className={`lx-touche ${styles.textButton}`}
            aria-pressed={soundOn}
            onClick={toggleSound}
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
      </div>

      <div className={styles.foot}>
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
              <strong>À retenir :</strong> <InlineText text={conclusion} />
            </p>
          </MoreDetails>
        </div>
        {video && (
          <a className={styles.download} href={video.url} download data-keep-clear>
            {`Télécharger la vidéo (MP4, ${megabytes(video.bytes)})`}
            <span className="visually-hidden"> : {scene.title}</span>
          </a>
        )}
      </div>
    </figure>
  );
}
