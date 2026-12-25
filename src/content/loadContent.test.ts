import { isDisplayable } from './checkShape';
import contenu from './editorial.json';
import {
  loadContent,
  MAX_BYTES,
  PORTAL_ORIGIN,
  PUBLICATION_DELAY_MS,
  PUBLICATION_URL,
  readPublication,
} from './loadContent';

const published = structuredClone(contenu);
published.site.title = 'Titre publié par le portail';

function answer(body: unknown, status = 200) {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  const fake = vi.fn<typeof fetch>(async () => new Response(text, { status }));
  vi.stubGlobal('fetch', fake);
  return fake;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('la publication du portail', () => {
  it('est demandée sans identifiants, puis affichée', async () => {
    vi.stubEnv('DEV', false);
    const fake = answer(published);
    expect(await loadContent()).toEqual({ content: published, draft: false });
    expect(fake).toHaveBeenCalledWith(
      PUBLICATION_URL,
      expect.objectContaining({ credentials: 'omit' }),
    );
  });

  it('n’est pas demandée en développement ni dans les essais', async () => {
    const fake = answer(published);
    expect((await loadContent()).content).toEqual(contenu);
    expect(fake).not.toHaveBeenCalled();
  });

  it('laisse la place au fichier du dépôt quand le portail est en panne', async () => {
    vi.stubEnv('DEV', false);
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('réseau')));
    expect((await loadContent()).content).toEqual(contenu);
    answer('absente', 404);
    expect((await loadContent()).content).toEqual(contenu);
  });

  it('est abandonnée après 3 secondes', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      (_url: string, { signal }: RequestInit) =>
        new Promise((_resolve, reject) => {
          signal?.addEventListener('abort', () => reject(new DOMException('', 'AbortError')));
        }),
    );
    const read = readPublication();
    await vi.advanceTimersByTimeAsync(PUBLICATION_DELAY_MS);
    await expect(read).resolves.toBeUndefined();
  });

  it('est refusée quand sa forme ou sa taille n’est pas attendue', async () => {
    const sansQuiz = structuredClone(published) as { sections: { quiz?: unknown }[] };
    delete sansQuiz.sections[0]?.quiz;
    const wrong = [
      '<html>page d’erreur</html>',
      null,
      [],
      { ...published, schemaVersion: 2 },
      { ...published, sections: {} },
      { ...published, pages: { home: {} } },
      { ...published, pageBlocks: { home: [] } },
      sansQuiz,
      JSON.stringify(published) + ' '.repeat(MAX_BYTES),
    ];
    for (const body of wrong) {
      answer(body);
      expect(await readPublication()).toBeUndefined();
    }
  });

  it('accepte un contenu aux textes et aux listes vides', () => {
    expect(
      isDisplayable({ ...published, sections: [], glossary: [], sources: [], shortcuts: [] }),
    ).toBe(true);
  });
});

describe('l’aperçu en cadre', () => {
  const frame = document.createElement('iframe');
  const outsider = document.createElement('iframe');
  const send = vi.fn();

  beforeEach(() => {
    document.body.append(frame, outsider);
    const parent = frame.contentWindow as Window;
    parent.postMessage = send;
    send.mockClear();
    vi.spyOn(window, 'parent', 'get').mockReturnValue(parent);
    window.history.replaceState(null, '', '/?apercu=1');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
    frame.remove();
    outsider.remove();
  });

  function receive(data: unknown, origin: string, source: Window | null) {
    window.dispatchEvent(new MessageEvent('message', { data, origin, source }));
  }

  it('demande le brouillon au portail seul, et ne lit que sa réponse', async () => {
    const fake = answer(published);
    let loaded: unknown;
    const loading = loadContent().then((result) => (loaded = result));
    expect(send).toHaveBeenCalledWith({ type: 'du-apercu-pret' }, PORTAL_ORIGIN);

    const draft = { type: 'du-apercu', contenu: published };
    receive(draft, 'https://exemple.invalid', window.parent);
    receive(draft, PORTAL_ORIGIN, outsider.contentWindow);
    receive(draft, PORTAL_ORIGIN, null);
    receive({ type: 'autre', contenu: published }, PORTAL_ORIGIN, window.parent);
    await Promise.resolve();
    expect(loaded).toBeUndefined();

    receive(draft, PORTAL_ORIGIN, window.parent);
    await loading;
    expect(loaded).toEqual({ content: published, draft: true });
    expect(fake).not.toHaveBeenCalled();
  });

  it('dit qu’un brouillon de mauvaise forme ne s’affiche pas', async () => {
    const loading = loadContent();
    receive({ type: 'du-apercu', contenu: { schemaVersion: 1 } }, PORTAL_ORIGIN, window.parent);
    expect(await loading).toEqual({ content: undefined, draft: true });
  });

  it('n’a pas d’effet hors d’un cadre', async () => {
    vi.restoreAllMocks();
    expect((await loadContent()).draft).toBe(false);
  });
});
