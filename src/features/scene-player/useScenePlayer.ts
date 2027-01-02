import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { usePrefersReducedMotion } from '@/features/preferences/usePrefersReducedMotion';
import { useStore } from '@/shared/lib/createStore';
import { paceStore, toPace } from './pace';
import { INITIAL_PLAYER_STATE, playerReducer, type PlayerAction } from './playerReducer';
import { stepDurationMs } from './timing';
import type { SceneFrame, SceneStep } from './types';

/** Au retour sur un onglet caché, le navigateur annonce tout le temps passé : on n'en compte rien de plus. */
const MAX_FRAME_MS = 250;

export function useScenePlayer(steps: readonly SceneStep[]) {
  const durations = useMemo(() => steps.map(stepDurationMs), [steps]);
  const pace = toPace(useStore(paceStore));
  const reducer = useCallback(
    (state: typeof INITIAL_PLAYER_STATE, action: PlayerAction) =>
      playerReducer(state, action, { durations, pace }),
    [durations, pace],
  );
  const [state, dispatch] = useReducer(reducer, INITIAL_PLAYER_STATE);
  const reducedMotion = usePrefersReducedMotion();
  const lastTimestamp = useRef<number | null>(null);

  const isRunning = state.status === 'playing';

  useEffect(() => {
    if (!isRunning) {
      lastTimestamp.current = null;
      return undefined;
    }
    let frameId = 0;
    const onFrame = (timestamp: number) => {
      const previous = lastTimestamp.current ?? timestamp;
      lastTimestamp.current = timestamp;
      dispatch({ type: 'tick', deltaMs: Math.min(MAX_FRAME_MS, timestamp - previous) });
      frameId = requestAnimationFrame(onFrame);
    };
    frameId = requestAnimationFrame(onFrame);
    return () => cancelAnimationFrame(frameId);
  }, [isRunning]);

  // L'affiche et la fin montrent l'image complète : tout ce que l'animation aura dessiné.
  const showsWhole = state.status === 'poster' || state.status === 'ended';
  const stepProgress = showsWhole ? 1 : Math.min(1, state.elapsedMs / (durations[state.step] ?? 1));
  const frame: SceneFrame = showsWhole
    ? { step: steps.length - 1, progress: 1 }
    : { step: state.step, progress: reducedMotion ? 1 : stepProgress };

  return { state, frame, dispatch, isRunning, durations, stepProgress, pace };
}
