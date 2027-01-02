import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PACE_STORAGE_KEY, paceStore, toPace } from './pace';
import { ScenePlayer } from './ScenePlayer';
import type { SceneDefinition, SceneFrame } from './types';

function Visual({ step, progress }: SceneFrame) {
  return <p data-testid="visual">{`${step}:${progress}`}</p>;
}

const scene: SceneDefinition = {
  id: 'entonnoir',
  title: 'Comment se passe une animation ?',
  legend: 'Une forme par étape.',
  note: 'Sam : cas fictif.',
  steps: [
    { caption: 'Première étape.' },
    { caption: 'Deuxième étape.' },
    { caption: 'Troisième étape.' },
  ],
  conclusion: 'Trois étapes, puis ce qu’il faut retenir.',
  Visual,
};

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const figure = () => screen.getByRole('figure', { name: /^Animation/ });
const counter = () => figure().querySelector('.counter');
const subtitle = () => figure().querySelector('.caption');
const visual = () => screen.getByTestId('visual');

/** Les images de l'animation, données une à une : `frame` reçoit l'heure en millisecondes. */
function controlFrames() {
  const waiting = new Map<number, FrameRequestCallback>();
  let lastId = 0;
  let now = 0;
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    waiting.set(++lastId, callback);
    return lastId;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
    waiting.delete(id);
  });
  const frame = (timestamp: number) => {
    now = timestamp;
    const due = [...waiting.values()];
    waiting.clear();
    act(() => due.forEach((callback) => callback(timestamp)));
  };
  /** Laisse passer le temps, image après image. */
  const wait = (ms: number) => {
    const end = now + ms;
    frame(now);
    while (now < end) frame(Math.min(end, now + 200));
  };
  return { frame, wait };
}

/** Un navigateur qui sait lire à voix haute. */
function installSpeech() {
  const spoken: SpeechSynthesisUtterance[] = [];
  class Utterance {
    lang = '';
    rate = 1;
    voice: SpeechSynthesisVoice | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(readonly text: string) {}
  }
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    configurable: true,
    value: Utterance,
  });
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      getVoices: () => [
        { lang: 'fr-CA', name: 'Canada' },
        { lang: 'fr_FR', name: 'France' },
      ],
      speak: (utterance: SpeechSynthesisUtterance) => spoken.push(utterance),
      cancel: () => undefined,
    },
  });
  return spoken;
}

describe('ScenePlayer', () => {
  afterEach(() => {
    paceStore.set({ pace: 'normal' });
    vi.restoreAllMocks();
    delete (window as Partial<Record<'speechSynthesis', unknown>>).speechSynthesis;
  });

  it('s’ouvre sur une affiche : l’image complète, le nombre d’étapes, la durée', () => {
    render(<ScenePlayer scene={scene} />);
    expect(visual()).toHaveTextContent('2:1');
    expect(counter()).toHaveTextContent('3 étapes, environ 10 secondes');
    expect(screen.getAllByRole('button', { name: /Lecture|Pas à pas/ })).toHaveLength(1);
    expect(button('Étape précédente')).toBeDisabled();
  });

  it('dit de quoi parle l’animation et comment la lire', () => {
    render(<ScenePlayer scene={scene} />);
    expect(figure()).toHaveAccessibleName('Animation : Comment se passe une animation ?');
    expect(screen.getAllByText('Une forme par étape.').length).toBeGreaterThan(0);
  });

  it('réserve la place de tous les sous-titres, sans les faire lire deux fois', () => {
    render(<ScenePlayer scene={scene} />);
    const hidden = [...figure().querySelectorAll('.sizer[aria-hidden="true"]')];
    expect(hidden.map((item) => item.textContent)).toEqual([
      'Première étape.',
      'Deuxième étape.',
      'Troisième étape.',
      'Trois étapes, puis ce qu’il faut retenir.',
    ]);
  });

  it('joue l’étape demandée à l’arrêt, puis s’arrête', async () => {
    const { wait } = controlFrames();
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);

    await user.click(button('Étape suivante'));
    expect(visual()).toHaveTextContent(/^0:0$/);
    wait(1750);
    expect(visual()).toHaveTextContent('0:0.5');
    wait(4000);
    expect(visual()).toHaveTextContent(/^0:1$/);
    expect(counter()).toHaveTextContent('Étape 1 sur 3');
    expect(button('Continuer')).toBeInTheDocument();
  });

  it('va jusqu’à la conclusion pas à pas, et revient à la dernière étape', async () => {
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);

    await user.click(button('Étape suivante'));
    await user.click(button('Étape suivante'));
    await user.click(button('Étape suivante'));
    await user.click(button('Voir ce qu’il faut retenir'));

    expect(counter()).toHaveTextContent('À retenir');
    expect(subtitle()).toHaveTextContent('Trois étapes, puis ce qu’il faut retenir.');
    expect(button('Voir ce qu’il faut retenir')).toBeDisabled();
    expect(button('Revoir')).toHaveFocus();

    await user.click(button('Étape précédente'));
    expect(counter()).toHaveTextContent('Étape 3 sur 3');
  });

  it('montre les étapes en haut, dès l’affiche, et y mène d’un clic', async () => {
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);
    const steps = screen.getByRole('list', { name: 'Étapes de l’animation' });

    await user.click(within(steps).getByRole('button', { name: 'Étape 3 sur 3' }));

    expect(counter()).toHaveTextContent('Étape 3 sur 3');
    expect(within(steps).getByRole('button', { name: 'Étape 3 sur 3' })).toHaveAttribute(
      'aria-current',
      'step',
    );
  });

  it('avance et recule avec les flèches du clavier, sauf dans la liste des rythmes', async () => {
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);

    button('Lecture').focus();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(counter()).toHaveTextContent('Étape 2 sur 3');
    await user.keyboard('{ArrowLeft}');
    expect(counter()).toHaveTextContent('Étape 1 sur 3');

    screen.getByLabelText('Rythme').focus();
    await user.keyboard('{ArrowRight}');
    expect(counter()).toHaveTextContent('Étape 1 sur 3');
    await user.keyboard('{Control>}{ArrowRight}{/Control}');
    expect(counter()).toHaveTextContent('Étape 1 sur 3');
  });

  it('lance et arrête la lecture d’un clic sur le dessin', async () => {
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);

    await user.click(visual());
    expect(button('Pause')).toBeInTheDocument();
    await user.click(visual());
    expect(button('Continuer')).toBeInTheDocument();
  });

  it('retient le rythme, pour toutes les animations', async () => {
    const user = userEvent.setup();
    const first = render(<ScenePlayer scene={scene} />);

    await user.selectOptions(screen.getByLabelText('Rythme'), 'Une étape à la fois');
    expect(counter()).toHaveTextContent(/^3 étapes$/);
    expect(window.localStorage.getItem(PACE_STORAGE_KEY)).toBe('{"pace":"step"}');

    first.unmount();
    render(<ScenePlayer scene={{ ...scene, id: 'pubmed' }} />);
    expect(screen.getByLabelText('Rythme')).toHaveDisplayValue('Une étape à la fois');
  });

  it('lit « normal » quand la valeur gardée est inconnue', () => {
    expect(toPace({ pace: 'turbo' })).toBe('normal');
    expect(toPace(null)).toBe('normal');
    expect(toPace({ pace: 'slow' })).toBe('slow');
  });

  it('ne saute pas d’étape au retour sur un onglet caché', async () => {
    const { frame } = controlFrames();
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);

    await user.click(button('Lecture'));
    frame(0);
    frame(600_000);
    expect(counter()).toHaveTextContent('Étape 1 sur 3');
    expect(Number(visual().textContent?.split(':')[1])).toBeCloseTo(250 / 3500);
  });

  it('lance la lecture avec « Écouter », et lit aussi la conclusion', async () => {
    const spoken = installSpeech();
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);

    await user.click(button('Écouter'));
    expect(button('Écouter')).toHaveAttribute('aria-pressed', 'true');
    expect(counter()).toHaveTextContent('Étape 1 sur 3');
    expect(spoken.at(-1)?.text).toBe('Première étape.');
    expect(spoken.at(-1)?.voice?.name).toBe('France');

    await user.click(button('Étape suivante'));
    await user.click(button('Étape suivante'));
    await user.click(button('Voir ce qu’il faut retenir'));
    expect(spoken.at(-1)?.text).toBe('Trois étapes, puis ce qu’il faut retenir.');
  });

  it('continue la lecture quand la voix est coupée', async () => {
    installSpeech();
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);

    await user.click(button('Écouter'));
    await user.click(button('Écouter'));

    expect(button('Écouter')).toHaveAttribute('aria-pressed', 'false');
    expect(button('Pause')).toBeInTheDocument();
  });

  it('attend la voix, sans se laisser libérer par la phrase coupée', async () => {
    const spoken = installSpeech();
    const { wait } = controlFrames();
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);

    await user.click(button('Écouter'));
    await user.click(button('Pause'));
    await user.click(button('Étape suivante'));
    act(() => spoken[0]?.onerror?.({} as SpeechSynthesisErrorEvent));
    wait(5000);
    expect(counter()).toHaveTextContent('Étape 2 sur 3');

    act(() => spoken.at(-1)?.onend?.({} as SpeechSynthesisEvent));
    wait(400);
    expect(button('Continuer')).toBeInTheDocument();
  });

  it('se met en pause quand le dessin sort de l’écran', () => {
    let report: (entries: { isIntersecting: boolean }[]) => void = () => undefined;
    Object.defineProperty(window, 'IntersectionObserver', {
      configurable: true,
      value: class {
        constructor(callback: typeof report) {
          report = callback;
        }
        observe() {}
        disconnect() {}
      },
    });
    render(<ScenePlayer scene={scene} />);

    fireEvent.click(button('Lecture'));
    act(() => report([{ isIntersecting: false }]));

    expect(button('Continuer')).toBeInTheDocument();
    delete (window as Partial<Record<'IntersectionObserver', unknown>>).IntersectionObserver;
  });

  it('propose le texte complet : légende, étapes et conclusion', () => {
    render(<ScenePlayer scene={scene} />);
    const transcript = screen.getByText('Lire tout le texte de l’animation').closest('details');
    expect(transcript).toHaveTextContent('Une forme par étape.');
    expect(transcript).toHaveTextContent('Troisième étape.');
    expect(transcript).toHaveTextContent('Trois étapes, puis ce qu’il faut retenir.');
  });
});
