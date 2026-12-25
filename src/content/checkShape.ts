/**
 * Contrôle léger d'un contenu reçu par le réseau, avant de l'afficher. Le portail contrôle déjà le
 * format complet ; ici, on vérifie seulement ce qui ferait tomber la page. Le validateur du format
 * (ajv) reste hors de la page : il pèse lourd.
 */
type Shape = 'texte' | 'nombre' | readonly [Shape] | { readonly [rubrique: string]: Shape };

const OBJET: Shape = {};
const BLOCS: Shape = [OBJET];
const PAGES = ['home', 'tools', 'glossary', 'help', 'sources', 'about'] as const;

const parPage = (shape: Shape): Shape => Object.fromEntries(PAGES.map((page) => [page, shape]));

const REQUIRED: Shape = {
  site: {
    title: 'texte',
    subtitle: 'texte',
    fullTitle: 'texte',
    shortTitle: 'texte',
    authors: ['texte'],
    lastChecked: 'texte',
  },
  sections: [
    {
      id: 'texte',
      slug: 'texte',
      question: 'texte',
      shortTitle: 'texte',
      promise: 'texte',
      lessons: [
        {
          slug: 'texte',
          question: 'texte',
          summary: 'texte',
          minutes: 'nombre',
          blocks: BLOCS,
          takeaways: ['texte'],
        },
      ],
      quiz: [{ id: 'texte', prompt: 'texte', choices: [{ text: 'texte', feedback: 'texte' }] }],
    },
  ],
  glossary: [
    { id: 'texte', term: 'texte', definition: 'texte', detail: 'texte', forms: ['texte'] },
  ],
  contacts: { author: OBJET, places: [{ people: [OBJET] }] },
  sources: [OBJET],
  shortcuts: [{ label: 'texte', to: 'texte' }],
  navigation: OBJET,
  tools: OBJET,
  toolGroups: [{ title: 'texte', tools: ['texte'] }],
  scenes: OBJET,
  pages: { ...(parPage(OBJET) as object), help: { universityLinks: [OBJET] } },
};

/** Les rubriques que le fichier du dépôt peut compléter : contrôlées seulement si elles sont là. */
const OPTIONAL: Record<string, Shape> = {
  toolContent: OBJET,
  pageBlocks: parPage(BLOCS),
  pageMetadata: { browserTitle: 'texte', browserDescription: 'texte' },
  sceneVisuals: OBJET,
};

function matches(value: unknown, shape: Shape): boolean {
  if (shape === 'texte') return typeof value === 'string';
  if (shape === 'nombre') return typeof value === 'number';
  if (Array.isArray(shape)) {
    const [item] = shape as readonly [Shape];
    return Array.isArray(value) && value.every((entry) => matches(entry, item));
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.entries(shape).every(([key, expected]) =>
    matches((value as Record<string, unknown>)[key], expected),
  );
}

export function isDisplayable(value: unknown): value is object {
  if (!matches(value, REQUIRED)) return false;
  const content = value as Record<string, unknown>;
  return (
    content.schemaVersion === 1 &&
    Object.entries(OPTIONAL).every(
      ([key, shape]) => !(key in content) || matches(content[key], shape),
    )
  );
}
