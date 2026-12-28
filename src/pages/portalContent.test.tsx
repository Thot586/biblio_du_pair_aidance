import { act, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { chooseContent } from '@/content/chosen';
import contenu from '@/content/editorial.json';
import type { Block, Section } from '@/content/types';

// Un contenu tel que le portail peut le publier, choisi avant d'importer l'application.
const published = structuredClone(contenu) as unknown as { sections: Section[] };
const file = (digit: string, extension: string) =>
  `https://fichiers.fenohasina.fr/${digit.repeat(64)}.${extension}`;
const [first, second] = published.sections as [Section, Section];
const blocks: Block[] = [
  {
    kind: 'image',
    url: file('a', 'webp'),
    alt: 'Une étagère de revues',
    caption: 'La salle de lecture.',
    credit: 'Photo du centre',
  },
  {
    kind: 'document',
    title: 'Grille de lecture zébrée',
    url: file('b', 'pdf'),
    description: 'À remplir en lisant un [article](https://exemple.org/article).',
    credit: 'Atelier du DU',
  },
  { kind: 'document', title: 'Adresse étrangère', url: 'https://exemple.org/fichier.pdf' },
];
first.color = 'sarcelle';
first.quiz = [];
first.lessons[0]?.blocks.push(...blocks);
first.lessons[1]?.blocks.push(
  { kind: 'heading', text: 'Vérifier en pratique' },
  { kind: 'paragraph', text: 'Une question de l’atelier' },
  {
    kind: 'more',
    title: 'Une correction de l’atelier',
    blocks: [{ kind: 'paragraph', text: 'Une explication de l’atelier' }],
  },
);
chooseContent(published, { draft: true });

const { routes } = await import('@/app/router');
const { buildSearchDocuments } = await import('@/features/search/documents');
const { nextStepInSection } = await import('@/features/progress/nextStep');
const { sectionCompletion } = await import('@/features/progress/progressStore');

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return render(<RouterProvider router={router} />);
}

const lesson = `/${first.slug}/${first.lessons[0]?.slug}`;
const lastLesson = `/${first.slug}/${first.lessons.at(-1)?.slug}`;

describe('les blocs publiés', () => {
  it('remplace la mise en pratique par les blocs du portail', () => {
    renderAt(`/${first.slug}/${first.lessons[1]?.slug}`);
    expect(screen.getAllByRole('heading', { name: 'Vérifier en pratique' })).toHaveLength(1);
    expect(screen.getByText('Une question de l’atelier')).toBeInTheDocument();
    expect(screen.getByText('Une correction de l’atelier')).toBeInTheDocument();
    expect(screen.queryByText('Votre objectif')).not.toBeInTheDocument();
  });

  it('montre une image avec son texte, sa légende et son crédit', () => {
    renderAt(lesson);
    const image = screen.getByRole('img', { name: 'Une étagère de revues' });
    expect(image).toHaveAttribute('crossorigin', 'anonymous');
    expect(image).toHaveAttribute('loading', 'lazy');
    expect(image.closest('figure')).toHaveTextContent(
      'La salle de lecture.Crédit : Photo du centre',
    );
    act(() => void image.dispatchEvent(new Event('error')));
    expect(screen.getByText('Cette image n’est plus disponible.')).toBeInTheDocument();
  });

  it('propose un document avec son format, et aucune adresse étrangère', () => {
    renderAt(lesson);
    expect(
      screen.getByRole('link', { name: /^Grille de lecture zébrée\s*\(PDF\)$/ }),
    ).toHaveAttribute('href', file('b', 'pdf'));
    expect(screen.getByRole('link', { name: /^article/ })).toHaveAttribute(
      'href',
      'https://exemple.org/article',
    );
    expect(screen.queryByRole('link', { name: /Adresse étrangère/ })).not.toBeInTheDocument();
  });

  it('se retrouvent par la recherche', () => {
    const found = buildSearchDocuments().find((document) => document.to === lesson);
    for (const text of ['étagère', 'salle de lecture', 'zébrée', 'À remplir', 'Atelier du DU']) {
      expect(found?.body).toContain(text);
    }
  });
});

describe('une section sans quiz', () => {
  it('n’a ni lien, ni page, ni résultat de recherche pour un quiz', () => {
    const { container, unmount } = renderAt(`/${first.slug}`);
    expect(container.querySelector(`a[href="/${first.slug}/quiz"]`)).toBeNull();
    unmount();
    renderAt(`/${first.slug}/quiz`);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cette page n’existe pas');
    expect(buildSearchDocuments().map(({ to }) => to)).not.toContain(`/${first.slug}/quiz`);
  });

  it('mène de la dernière page à la section suivante', () => {
    renderAt(lastLesson);
    expect(screen.getByRole('link', { name: /^Section suivante/ })).toHaveAttribute(
      'href',
      `/${second.slug}`,
    );
    expect(screen.queryByRole('link', { name: 'Le quiz' })).not.toBeInTheDocument();
  });

  it('se termine quand ses pages sont lues', () => {
    const readLessons = Object.fromEntries(
      first.lessons.map(({ slug }) => [`${first.slug}/${slug}`, true as const]),
    );
    const progress = { readLessons, quizzes: {} };
    expect(sectionCompletion(first, progress)).toBe(1);
    expect(nextStepInSection(first, progress)).toBeUndefined();
  });
});

describe('la couleur d’une section', () => {
  it('marque la section et ses pages, et elles seules', () => {
    for (const path of [`/${first.slug}`, lesson]) {
      const { container, unmount } = renderAt(path);
      expect(container.querySelector('main [data-section-color="sarcelle"]')).not.toBeNull();
      unmount();
    }
    const { container } = renderAt('/');
    expect(container.querySelectorAll('[data-section-color]')).toHaveLength(1);
  });
});

describe('l’aperçu du brouillon', () => {
  it('porte son bandeau', () => {
    renderAt('/');
    expect(screen.getByText('Aperçu du brouillon')).toBeInTheDocument();
  });

  it('dit simplement qu’une page incomplète ne s’affiche pas', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const broken = second.lessons[0];
    if (!broken) throw new Error('Il faut une leçon.');
    broken.blocks = [{ kind: 'list' } as Block];
    renderAt(`/${second.slug}/${broken.slug}`);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Le brouillon ne peut pas s’afficher ici',
    );
  });
});
