import { ANNOUNCE_AFTER_MS, boot } from './boot';

const loadContent = vi.hoisted(() => vi.fn());
vi.mock('@/content/loadContent', () => ({ loadContent, isPreviewFrame: () => false }));
vi.mock('@/content/chosen', () => ({ chooseContent: vi.fn() }));

const contenu = {};

afterEach(() => {
  vi.useRealTimers();
});

describe('le démarrage', () => {
  it('se tait d’abord, puis annonce l’attente, puis lance l’application', async () => {
    vi.useFakeTimers();
    let deliver: (value: unknown) => void = () => undefined;
    loadContent.mockReturnValue(new Promise((resolve) => (deliver = resolve)));
    const root = document.createElement('div');
    const start = vi.fn();
    const booting = boot(root, async () => ({ start }));

    const status = root.querySelector('[role="status"]');
    expect(status).toBeEmptyDOMElement();
    vi.advanceTimersByTime(ANNOUNCE_AFTER_MS);
    expect(status).toHaveTextContent('Chargement de la page.');

    deliver({ content: contenu, draft: false });
    await booting;
    expect(start).toHaveBeenCalledWith(root);
  });

  it('dit en clair que la page n’a pas pu s’afficher', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    loadContent.mockRejectedValue(new Error('fichier introuvable'));
    const root = document.createElement('div');
    await boot(root);
    expect(root.querySelector('[role="alert"]')).toHaveTextContent(
      'Cette page n’a pas pu s’afficher',
    );
  });
});
