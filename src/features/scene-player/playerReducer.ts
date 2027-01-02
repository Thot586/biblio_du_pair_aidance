import { PACE_SPEEDS, type Pace } from './pace';

/**
 * `poster` : avant la première lecture, l'image finale sert d'affiche. `ended` : la conclusion.
 * Entre les deux, la lecture enchaîne les étapes, sauf au rythme « Une étape à la fois ».
 */
export type PlayerStatus = 'poster' | 'playing' | 'paused' | 'ended';

export interface PlayerState {
  step: number;
  elapsedMs: number;
  status: PlayerStatus;
  /** L'étape en cours se joue, puis la lecture s'arrête : la personne avance pas à pas. */
  stopAtEnd: boolean;
  /** Tant que la voix lit le sous-titre, l'animation attend à la fin de l'étape. */
  held: boolean;
}

export type PlayerAction =
  | { type: 'toggle' }
  | { type: 'pause' }
  | { type: 'listen' }
  | { type: 'next' }
  | { type: 'previous' }
  | { type: 'goTo'; step: number }
  | { type: 'tick'; deltaMs: number }
  | { type: 'setHeld'; held: boolean };

export interface PlayerContext {
  durations: readonly number[];
  pace: Pace;
}

export const INITIAL_PLAYER_STATE: PlayerState = {
  step: 0,
  elapsedMs: 0,
  status: 'poster',
  stopAtEnd: false,
  held: false,
};

export function playerReducer(
  state: PlayerState,
  action: PlayerAction,
  { durations, pace }: PlayerContext,
): PlayerState {
  const lastStep = durations.length - 1;
  const clampStep = (step: number) => Math.min(lastStep, Math.max(0, step));

  switch (action.type) {
    case 'toggle':
      return toggle(state, durations);
    case 'pause':
      return state.status === 'playing' ? { ...state, status: 'paused' } : state;
    case 'listen':
      return listen(state);
    case 'next':
      if (state.status === 'ended') return state;
      if (state.status === 'poster') return choose(state, 0);
      return state.step >= lastStep ? end(state, durations) : choose(state, state.step + 1);
    case 'previous':
      if (state.status === 'ended') return choose(state, lastStep);
      if (state.status === 'poster' || state.step === 0) return state;
      return choose(state, state.step - 1);
    case 'goTo':
      return choose(state, clampStep(action.step));
    case 'setHeld':
      return { ...state, held: action.held };
    case 'tick':
      return tick(state, action.deltaMs, durations, pace);
  }
}

/** Depuis le début, sans arrêt demandé. */
function restart(state: PlayerState): PlayerState {
  return { ...state, step: 0, elapsedMs: 0, status: 'playing', stopAtEnd: false };
}

function end(state: PlayerState, durations: readonly number[]): PlayerState {
  const step = durations.length - 1;
  return { ...state, step, elapsedMs: durations[step] ?? 0, status: 'ended', stopAtEnd: false };
}

function toggle(state: PlayerState, durations: readonly number[]): PlayerState {
  switch (state.status) {
    case 'playing':
      return { ...state, status: 'paused' };
    case 'paused': {
      if (state.elapsedMs < (durations[state.step] ?? 0)) {
        return { ...state, status: 'playing', stopAtEnd: false };
      }
      // Une étape finie : on passe à la suivante, ou à la conclusion.
      return state.step >= durations.length - 1
        ? end(state, durations)
        : { ...state, step: state.step + 1, elapsedMs: 0, status: 'playing', stopAtEnd: false };
    }
    case 'poster':
    case 'ended':
      return restart(state);
  }
}

/** « Écouter » lance la lecture : la voix a besoin du début de la phrase. */
function listen(state: PlayerState): PlayerState {
  switch (state.status) {
    case 'playing':
      return state;
    case 'paused':
      return { ...state, elapsedMs: 0, status: 'playing', stopAtEnd: false };
    case 'poster':
    case 'ended':
      return restart(state);
  }
}

/**
 * L'étape choisie se joue depuis son début. Pendant la lecture, la lecture continue ; à l'arrêt,
 * elle s'arrête à la fin de cette étape.
 */
function choose(state: PlayerState, step: number): PlayerState {
  const stopAtEnd = state.status === 'playing' ? state.stopAtEnd : true;
  return { ...state, step, elapsedMs: 0, status: 'playing', stopAtEnd };
}

function tick(
  state: PlayerState,
  deltaMs: number,
  durations: readonly number[],
  pace: Pace,
): PlayerState {
  if (state.status !== 'playing') return state;

  const duration = durations[state.step] ?? 0;
  const elapsedMs = state.elapsedMs + deltaMs * PACE_SPEEDS[pace];
  if (elapsedMs < duration) return { ...state, elapsedMs };
  if (state.held) return { ...state, elapsedMs: duration };

  if (state.stopAtEnd || pace === 'step') {
    return { ...state, elapsedMs: duration, status: 'paused', stopAtEnd: false };
  }
  return state.step >= durations.length - 1
    ? end(state, durations)
    : { ...state, step: state.step + 1, elapsedMs: 0 };
}
