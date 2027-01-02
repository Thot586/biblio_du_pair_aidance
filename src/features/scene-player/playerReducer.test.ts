import type { Pace } from './pace';
import {
  INITIAL_PLAYER_STATE,
  playerReducer,
  type PlayerAction,
  type PlayerState,
} from './playerReducer';

const durations = [1000, 2000, 1000] as const;
const reduce = (state: PlayerState, action: PlayerAction, pace: Pace = 'normal') =>
  playerReducer(state, action, { durations, pace });
const tick = (deltaMs: number): PlayerAction => ({ type: 'tick', deltaMs });
const playing: PlayerState = { ...INITIAL_PLAYER_STATE, status: 'playing' };
const paused: PlayerState = { ...playing, status: 'paused' };
const ended: PlayerState = { ...playing, status: 'ended', step: 2, elapsedMs: 1000 };

describe('playerReducer', () => {
  it('commence par l’affiche, sans lecture automatique', () => {
    expect(INITIAL_PLAYER_STATE.status).toBe('poster');
    expect(reduce(INITIAL_PLAYER_STATE, tick(500))).toEqual(INITIAL_PLAYER_STATE);
  });

  it('lance la lecture depuis la première étape', () => {
    expect(reduce(INITIAL_PLAYER_STATE, { type: 'toggle' })).toMatchObject({
      step: 0,
      elapsedMs: 0,
      status: 'playing',
    });
  });

  it('enchaîne les étapes sans s’arrêter', () => {
    expect(reduce(playing, tick(1000))).toMatchObject({
      step: 1,
      elapsedMs: 0,
      status: 'playing',
    });
  });

  it('se termine sur la conclusion, puis Revoir repart du début', () => {
    const end = reduce({ ...playing, step: 2 }, tick(1000));
    expect(end).toMatchObject({ step: 2, status: 'ended' });
    expect(reduce(end, { type: 'toggle' })).toMatchObject({
      step: 0,
      elapsedMs: 0,
      status: 'playing',
    });
  });

  it('joue l’étape choisie à l’arrêt, puis s’arrête à sa fin', () => {
    const chosen = reduce(paused, { type: 'goTo', step: 1 });
    expect(chosen).toMatchObject({ step: 1, elapsedMs: 0, status: 'playing', stopAtEnd: true });
    expect(reduce(chosen, tick(2000))).toMatchObject({
      step: 1,
      elapsedMs: 2000,
      status: 'paused',
      stopAtEnd: false,
    });
  });

  it('continue depuis l’étape choisie pendant la lecture', () => {
    expect(reduce(playing, { type: 'goTo', step: 2 })).toMatchObject({
      step: 2,
      elapsedMs: 0,
      status: 'playing',
      stopAtEnd: false,
    });
  });

  it('montre le mouvement avec Suivant, depuis l’affiche comme à l’arrêt', () => {
    const first = reduce(INITIAL_PLAYER_STATE, { type: 'next' });
    expect(first).toMatchObject({ step: 0, elapsedMs: 0, status: 'playing', stopAtEnd: true });
    const second = reduce(reduce(first, tick(1000)), { type: 'next' });
    expect(second).toMatchObject({ step: 1, elapsedMs: 0, status: 'playing', stopAtEnd: true });
  });

  it('mène à la conclusion après la dernière étape, et en revient sans en sauter', () => {
    const end = reduce({ ...paused, step: 2, elapsedMs: 1000 }, { type: 'next' });
    expect(end).toMatchObject({ step: 2, status: 'ended' });
    expect(reduce(end, { type: 'next' })).toBe(end);
    expect(reduce(end, { type: 'previous' })).toMatchObject({
      step: 2,
      elapsedMs: 0,
      status: 'playing',
      stopAtEnd: true,
    });
  });

  it('ne recule pas avant la première étape', () => {
    expect(reduce(INITIAL_PLAYER_STATE, { type: 'previous' })).toBe(INITIAL_PLAYER_STATE);
    expect(reduce(paused, { type: 'previous' })).toBe(paused);
    expect(reduce(INITIAL_PLAYER_STATE, { type: 'goTo', step: 99 }).step).toBe(2);
  });

  it('reprend où la pause l’a laissée, sans arrêt demandé', () => {
    const stopped = reduce({ ...playing, elapsedMs: 400, stopAtEnd: true }, { type: 'toggle' });
    expect(stopped.status).toBe('paused');
    expect(reduce(stopped, { type: 'toggle' })).toMatchObject({
      elapsedMs: 400,
      status: 'playing',
      stopAtEnd: false,
    });
  });

  it('passe à l’étape suivante quand l’étape affichée est finie, puis à la conclusion', () => {
    expect(reduce({ ...paused, elapsedMs: 1000 }, { type: 'toggle' })).toMatchObject({
      step: 1,
      elapsedMs: 0,
      status: 'playing',
    });
    expect(reduce({ ...paused, step: 2, elapsedMs: 1000 }, { type: 'toggle' }).status).toBe(
      'ended',
    );
  });

  it('s’arrête après chaque étape au rythme « Une étape à la fois », la dernière comprise', () => {
    expect(reduce(playing, tick(1000), 'step')).toMatchObject({
      step: 0,
      elapsedMs: 1000,
      status: 'paused',
    });
    expect(reduce({ ...playing, step: 2 }, tick(1000), 'step')).toMatchObject({
      step: 2,
      status: 'paused',
    });
  });

  it('applique le rythme choisi', () => {
    expect(reduce(playing, tick(100), 'slow').elapsedMs).toBe(75);
    expect(reduce(playing, tick(100), 'normal').elapsedMs).toBe(100);
    expect(reduce(playing, tick(100), 'fast').elapsedMs).toBe(150);
  });

  it('avec Écouter, part du début d’une phrase', () => {
    expect(reduce(INITIAL_PLAYER_STATE, { type: 'listen' })).toMatchObject({
      step: 0,
      elapsedMs: 0,
      status: 'playing',
    });
    expect(reduce(ended, { type: 'listen' })).toMatchObject({ step: 0, status: 'playing' });
    expect(
      reduce({ ...paused, step: 1, elapsedMs: 900, stopAtEnd: true }, { type: 'listen' }),
    ).toMatchObject({ step: 1, elapsedMs: 0, status: 'playing', stopAtEnd: false });
    const running = { ...playing, elapsedMs: 300 };
    expect(reduce(running, { type: 'listen' })).toBe(running);
  });

  it('attend la fin de la voix avant de changer d’étape ou de s’arrêter', () => {
    const waiting = reduce({ ...playing, held: true }, tick(5000), 'step');
    expect(waiting).toMatchObject({ step: 0, elapsedMs: 1000, status: 'playing' });

    const released = reduce(waiting, { type: 'setHeld', held: false });
    expect(reduce(released, tick(16), 'step').status).toBe('paused');
    expect(reduce(released, tick(16)).step).toBe(1);
  });
});
