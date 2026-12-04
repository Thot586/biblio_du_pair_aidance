import { INITIAL_PLAYER_STATE, playerReducer, type PlayerState } from './playerReducer';

const durations = [1000, 2000, 1000] as const;
const reduce = (state: PlayerState, action: Parameters<typeof playerReducer>[1]) =>
  playerReducer(state, action, durations);
const playing: PlayerState = { ...INITIAL_PLAYER_STATE, status: 'playing' };

describe('playerReducer', () => {
  it('commence par l’affiche, sans lecture automatique', () => {
    expect(INITIAL_PLAYER_STATE.status).toBe('poster');
    expect(reduce(INITIAL_PLAYER_STATE, { type: 'tick', deltaMs: 500 })).toEqual(
      INITIAL_PLAYER_STATE,
    );
  });

  it('lance la lecture depuis la première étape', () => {
    expect(reduce(INITIAL_PLAYER_STATE, { type: 'toggle' })).toMatchObject({
      step: 0,
      elapsedMs: 0,
      status: 'playing',
    });
  });

  it('enchaîne les étapes sans s’arrêter', () => {
    const after = reduce(playing, { type: 'tick', deltaMs: 1000 });
    expect(after).toMatchObject({ step: 1, elapsedMs: 0, status: 'playing' });
  });

  it('se termine sur la conclusion, puis Revoir repart du début', () => {
    const ended = reduce({ ...playing, step: 2 }, { type: 'tick', deltaMs: 1000 });
    expect(ended).toMatchObject({ step: 2, status: 'ended' });
    expect(reduce(ended, { type: 'toggle' })).toMatchObject({
      step: 0,
      elapsedMs: 0,
      status: 'playing',
    });
  });

  it('continue depuis l’étape choisie pendant la lecture', () => {
    expect(reduce(playing, { type: 'goTo', step: 2 })).toMatchObject({
      step: 2,
      elapsedMs: 0,
      status: 'playing',
    });
  });

  it('montre en entier l’étape choisie à l’arrêt, puis la rejoue au lancement', () => {
    const shown = reduce({ ...playing, status: 'paused' }, { type: 'goTo', step: 1 });
    expect(shown).toMatchObject({ step: 1, elapsedMs: 2000, status: 'paused' });
    expect(reduce(shown, { type: 'toggle' })).toMatchObject({
      step: 1,
      elapsedMs: 0,
      status: 'playing',
    });
  });

  it('reprend où la pause l’a laissée', () => {
    const paused = reduce({ ...playing, elapsedMs: 400 }, { type: 'toggle' });
    expect(paused.status).toBe('paused');
    expect(reduce(paused, { type: 'toggle' })).toMatchObject({ elapsedMs: 400, status: 'playing' });
  });

  it('passe de l’affiche à la première étape avec Suivant', () => {
    expect(reduce(INITIAL_PLAYER_STATE, { type: 'next' })).toMatchObject({
      step: 0,
      elapsedMs: 1000,
      status: 'paused',
    });
  });

  it('applique la vitesse choisie', () => {
    const fast = reduce({ ...playing, speed: 1.5 }, { type: 'tick', deltaMs: 100 });
    expect(fast.elapsedMs).toBe(150);
  });

  it('attend la fin de la voix avant de changer d’étape', () => {
    const waiting = reduce({ ...playing, held: true }, { type: 'tick', deltaMs: 5000 });
    expect(waiting).toMatchObject({ step: 0, elapsedMs: 1000, status: 'playing' });

    const released = reduce(reduce(waiting, { type: 'setHeld', held: false }), {
      type: 'tick',
      deltaMs: 16,
    });
    expect(released.step).toBe(1);
  });

  it('ne dépasse jamais les bornes de l’animation', () => {
    expect(reduce(INITIAL_PLAYER_STATE, { type: 'previous' }).step).toBe(0);
    expect(reduce(INITIAL_PLAYER_STATE, { type: 'goTo', step: 99 }).step).toBe(2);
    expect(reduce({ ...playing, status: 'paused', step: 2 }, { type: 'next' }).step).toBe(2);
  });
});
