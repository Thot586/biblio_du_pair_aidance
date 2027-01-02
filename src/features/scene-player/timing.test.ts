import { approximateDuration, countWords, stepDurationMs } from './timing';

describe('le temps de chaque étape', () => {
  it('grandit avec la longueur du sous-titre', () => {
    const short = stepDurationMs({ caption: 'Le site propose le terme officiel, en français.' });
    const long = stepDurationMs({
      caption:
        'Dernière question : quelqu’un qui la connaît pourrait-il la reconnaître ? Si le doute reste, on n’envoie rien.',
    });
    expect(long).toBeGreaterThan(short);
  });

  it('ne compte pas les marques de mise en forme', () => {
    expect(
      stepDurationMs({ caption: 'La [[bibliographie|bibliographie]] du mémoire de Sam.' }),
    ).toBe(stepDurationMs({ caption: 'La bibliographie du mémoire de Sam.' }));
  });

  it('laisse toujours le temps de regarder, et respecte le minimum demandé par le dessin', () => {
    expect(stepDurationMs({ caption: 'Court.' })).toBe(3500);
    expect(stepDurationMs({ caption: 'Court.', durationMs: 6000 })).toBe(6000);
  });

  it('ne compte pas un signe seul comme un mot', () => {
    expect(countWords('Quand ? L’année vient juste après : ici.')).toBe(6);
  });

  it('laisse une seconde, puis 130 mots par minute', () => {
    const caption = Array.from({ length: 13 }, () => 'un').join(' ');
    expect(stepDurationMs({ caption })).toBe(7000);
  });
});

describe('la durée annoncée', () => {
  it('s’arrondit à cinq secondes', () => {
    expect(approximateDuration(43_200)).toBe('environ 45 secondes');
    expect(approximateDuration(92_000)).toBe('environ 1 min 30 s');
    expect(approximateDuration(120_000)).toBe('environ 2 min');
  });
});
