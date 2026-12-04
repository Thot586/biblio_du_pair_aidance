/**
 * `poster` : avant la première lecture, l'image finale sert d'affiche. `ended` : la conclusion.
 * Entre les deux, la lecture enchaîne les étapes sans s'arrêter.
 */
export type PlayerStatus = 'poster' | 'playing' | 'paused' | 'ended';

export interface PlayerState {
  step: number;
  elapsedMs: number;
  status: PlayerStatus;
  speed: number;
  /** Tant que la voix lit le sous-titre, l'animation attend à la fin de l'étape. */
  held: boolean;
}

export type PlayerAction =
  | { type: 'toggle' }
  | { type: 'pause' }
  | { type: 'next' }
  | { type: 'previous' }
  | { type: 'goTo'; step: number }
  | { type: 'tick'; deltaMs: number }
  | { type: 'setSpeed'; speed: number }
  | { type: 'setHeld'; held: boolean };

export const INITIAL_PLAYER_STATE: PlayerState = {
  step: 0,
  elapsedMs: 0,
  status: 'poster',
  speed: 1,
  held: false,
};

export function playerReducer(
  state: PlayerState,
  action: PlayerAction,
  durations: readonly number[],
): PlayerState {
  const lastStep = durations.length - 1;
  const clampStep = (step: number) => Math.min(lastStep, Math.max(0, step));

  switch (action.type) {
    case 'toggle':
      return toggle(state, durations);
    case 'pause':
      return state.status === 'playing' ? { ...state, status: 'paused' } : state;
    case 'next':
      return goTo(state, state.status === 'poster' ? 0 : clampStep(state.step + 1), durations);
    case 'previous':
      return goTo(state, clampStep(state.step - 1), durations);
    case 'goTo':
      return goTo(state, clampStep(action.step), durations);
    case 'setSpeed':
      return { ...state, speed: action.speed };
    case 'setHeld':
      return { ...state, held: action.held };
    case 'tick':
      return tick(state, action.deltaMs, durations);
  }
}

function toggle(state: PlayerState, durations: readonly number[]): PlayerState {
  switch (state.status) {
    case 'playing':
      return { ...state, status: 'paused' };
    case 'paused': {
      // Une étape montrée en entier se rejoue depuis son début.
      const finished = state.elapsedMs >= (durations[state.step] ?? 0);
      return { ...state, elapsedMs: finished ? 0 : state.elapsedMs, status: 'playing' };
    }
    case 'poster':
    case 'ended':
      return { ...state, step: 0, elapsedMs: 0, status: 'playing' };
  }
}

/** Pendant la lecture, on continue depuis l'étape choisie ; à l'arrêt, on la montre en entier. */
function goTo(state: PlayerState, step: number, durations: readonly number[]): PlayerState {
  if (state.status === 'playing') return { ...state, step, elapsedMs: 0 };
  return { ...state, step, elapsedMs: durations[step] ?? 0, status: 'paused' };
}

function tick(state: PlayerState, deltaMs: number, durations: readonly number[]): PlayerState {
  if (state.status !== 'playing') return state;

  const duration = durations[state.step] ?? 0;
  const elapsedMs = state.elapsedMs + deltaMs * state.speed;
  if (elapsedMs < duration) return { ...state, elapsedMs };
  if (state.held) return { ...state, elapsedMs: duration };

  return state.step >= durations.length - 1
    ? { ...state, elapsedMs: duration, status: 'ended' }
    : { ...state, step: state.step + 1, elapsedMs: 0 };
}
