import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '@/app/router';
import { course, lessonCount } from '@/content/course';
import { RESOURCE_CATEGORIES, RESOURCES, resourceGroups } from '@/content/resources';
import { SHORTCUTS } from '@/content/shortcuts';
import { AUTHORS, SITE_TITLE } from '@/content/site';
import type { Lesson, LessonKey } from '@/content/types';
import { clearProgress, setLessonRead } from '@/features/progress/progressStore';
import { TOOL_GROUPS, TOOLS } from '@/features/tools/catalog';
import { stripInline } from '@/shared/ui/inlineText/parseInline';

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return render(<RouterProvider router={router} />);
}

function markRead(...keys: LessonKey[]) {
  for (const key of keys) setLessonRead(key, true);
}

/**
 * Les textes du contenu se modifient dans l'éditeur : les tests les lisent dans les données au lieu
 * de les recopier, pour qu'une correction de texte ne bloque jamais la publication.
 */
function textPattern(text: string, anchored = false): RegExp {
  const pattern = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  return new RegExp(anchored ? `^${pattern}` : pattern);
}

function plainText(text: string | null | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

const [firstSection, section, nextSectionInCourse] = course;
if (!firstSection || !section || !nextSectionInCourse || section.lessons.length < 3) {
  throw new Error('Ces tests demandent au moins trois sections, dont la deuxième a trois pages.');
}
const [firstLesson, middleLesson, followingLesson] = section.lessons as [Lesson, Lesson, Lesson];
const lastLesson = section.lessons.at(-1) as Lesson;
const middlePath = `/${section.slug}/${middleLesson.slug}`;

/** La page qui emploie le plus de sortes de blocs : le meilleur terrain pour l'accessibilité. */
const richestLesson = course
  .flatMap((candidate) =>
    candidate.lessons.map((lesson) => ({
      path: `/${candidate.slug}/${lesson.slug}`,
      kinds: new Set(lesson.blocks.map((block) => block.kind)).size,
    })),
  )
  .sort((a, b) => b.kinds - a.kinds)[0] as { path: string };

async function expectNoAccessibilityViolation(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  });
  expect(results.violations.map((violation) => `${violation.id} : ${violation.help}`)).toEqual([]);
}

describe('l’accueil', () => {
  it('présente le titre et toutes les sections', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(SITE_TITLE);
    for (const each of course) {
      expect(screen.getByRole('link', { name: textPattern(each.question) })).toBeInTheDocument();
    }
  });

  it('nomme les auteurs et affiche les logos', () => {
    renderAt('/');
    const footer = screen.getByRole('contentinfo');
    expect(
      within(footer).getByText((text) => text.includes(AUTHORS.join(' et '))),
    ).toBeInTheDocument();
    expect(within(footer).getAllByRole('img')).toHaveLength(3);
  });

  it('est accessible', async () => {
    const { container } = renderAt('/');
    await expectNoAccessibilityViolation(container);
  });

  it('propose de commencer à une personne qui arrive', () => {
    clearProgress();
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Commencer le parcours' })).toHaveAttribute(
      'href',
      `/${course[0]?.slug}/${course[0]?.lessons[0]?.slug}`,
    );
  });

  it('propose de continuer à une personne qui a déjà lu', () => {
    clearProgress();
    markRead(`${firstSection.slug}/${firstSection.lessons[0]?.slug}` as LessonKey);
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Continuer le parcours' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Commencer le parcours' })).not.toBeInTheDocument();
    expect(screen.getByText(new RegExp(`1 page lue sur ${lessonCount()}`))).toBeInTheDocument();
    clearProgress();
  });

  it('dit combien de temps prend chaque section', () => {
    renderAt('/');
    expect(screen.queryByText('À découvrir')).not.toBeInTheDocument();
    for (const each of course) {
      expect(screen.getByRole('link', { name: textPattern(each.question) })).toHaveTextContent(
        /\d+ pages?, environ/,
      );
    }
  });
});

describe('la navigation', () => {
  it('garde l’onglet Parcours allumé dans une leçon', () => {
    renderAt('/citer/exemples');
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    expect(within(nav).getByRole('link', { name: 'Parcours' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('allume l’onglet de la boîte à outils dans un outil', () => {
    renderAt('/outils/generateur-apa');
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    expect(within(nav).getByRole('link', { name: 'Parcours' })).not.toHaveAttribute('aria-current');
    expect(within(nav).getByRole('link', { name: 'Boîte à outils' })).toHaveAttribute(
      'aria-current',
    );
  });
});

describe('la recherche', () => {
  it('mène à la page de résultats depuis n’importe quelle page', async () => {
    const user = userEvent.setup();
    renderAt('/aide');

    await user.type(
      screen.getByRole('searchbox', { name: 'Rechercher sur le site' }),
      'doi{Enter}',
    );

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(/Résultats pour/);
    expect(screen.getByRole('link', { name: /^DOI/ })).toHaveAttribute('href', '/glossaire#doi');
  });

  it('ne change pas de page pendant la frappe', async () => {
    const user = userEvent.setup();
    renderAt('/aide');

    await user.type(screen.getByRole('searchbox', { name: 'Rechercher sur le site' }), 'doi');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Qui peut m’aider');
  });

  it('remet la recherche dans le champ quand on arrive par un lien', () => {
    renderAt('/recherche?q=apa');
    expect(screen.getByRole('searchbox', { name: 'Rechercher sur le site' })).toHaveValue('apa');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('apa');
  });

  it('aide à repartir quand rien n’est trouvé', () => {
    renderAt('/recherche?q=xylophone');
    expect(screen.getByText(/Rien ne correspond/)).toBeInTheDocument();
    for (const shortcut of SHORTCUTS) {
      expect(
        screen.getByRole('link', { name: textPattern(shortcut.label, true) }),
      ).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: 'qui contacter' })).toHaveAttribute('href', '/aide');
  });

  it('propose des situations quand le champ est vide', () => {
    renderAt('/recherche');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Que cherchez-vous');
    for (const shortcut of SHORTCUTS) {
      expect(
        screen.getByRole('link', { name: textPattern(shortcut.label, true) }),
      ).toBeInTheDocument();
    }
  });

  it('est accessible', async () => {
    const { container } = renderAt('/recherche?q=apa');
    await expectNoAccessibilityViolation(container);
  });
});

describe('une section', () => {
  it('liste ses leçons et son quiz', () => {
    renderAt(`/${section.slug}`);
    for (const lesson of section.lessons) {
      expect(
        screen.getAllByRole('link', { name: textPattern(lesson.question) }).length,
      ).toBeGreaterThan(0);
    }
    expect(screen.getByRole('link', { name: /Le quiz/ })).toBeInTheDocument();
  });

  it('propose de commencer, puis de continuer', () => {
    clearProgress();
    const { unmount } = renderAt(`/${section.slug}`);
    expect(screen.getByRole('link', { name: 'Commencer cette section' })).toBeInTheDocument();
    unmount();

    markRead(`${section.slug}/${firstLesson.slug}` as LessonKey);
    renderAt(`/${section.slug}`);
    expect(screen.getByRole('link', { name: 'Continuer cette section' })).toBeInTheDocument();
    clearProgress();
  });

  it('mène à la section suivante', () => {
    renderAt(`/${section.slug}`);
    expect(
      screen.getByRole('link', {
        name: new RegExp(
          `^Section suivante\\s*:\\s*${textPattern(nextSectionInCourse.question).source}`,
        ),
      }),
    ).toHaveAttribute('href', `/${nextSectionInCourse.slug}`);
  });

  it('nomme aussi la section précédente', () => {
    renderAt(`/${nextSectionInCourse.slug}`);
    expect(
      screen.getByRole('link', {
        name: new RegExp(`^Section précédente\\s*:\\s*${textPattern(section.question).source}`),
      }),
    ).toHaveAttribute('href', `/${section.slug}`);
  });

  it('montre où l’on se trouve', () => {
    renderAt(`/${section.slug}`);
    const trail = screen.getByRole('navigation', { name: 'Fil d’Ariane' });
    expect(within(trail).getByRole('link', { name: 'Parcours' })).toHaveAttribute('href', '/');
  });
});

describe('une leçon', () => {
  it('s’affiche, enregistre la lecture et propose la suite', async () => {
    const user = userEvent.setup();
    renderAt(middlePath);

    expect(plainText(screen.getByRole('heading', { level: 1 }).textContent)).toBe(
      plainText(middleLesson.question),
    );
    const read = screen.getByRole('checkbox', { name: 'J’ai lu cette page' });
    await user.click(read);
    expect(read).toBeChecked();
    expect(screen.getByRole('link', { name: /^Page suivante/ })).toHaveTextContent(
      plainText(followingLesson.question),
    );
    clearProgress();
  });

  it('place l’essentiel avant le détail de la page', () => {
    renderAt(middlePath);
    const essential = screen.getByRole('region', { name: 'L’essentiel' });
    const firstDetail = screen.getByRole('checkbox', { name: 'J’ai lu cette page' });
    expect(
      essential.compareDocumentPosition(firstDetail) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('dit à quelle page de la section on se trouve', () => {
    renderAt(middlePath);
    expect(
      screen.getByText(new RegExp(`Page 2 sur ${section.lessons.length}`)),
    ).toBeInTheDocument();
  });

  it('marque la page comme lue quand on passe à la suivante', async () => {
    const user = userEvent.setup();
    clearProgress();
    renderAt(middlePath);

    await user.click(screen.getByRole('link', { name: /^Page suivante/ }));

    await user.click(await screen.findByRole('link', { name: /^Page précédente/ }));
    expect(await screen.findByRole('checkbox', { name: 'J’ai lu cette page' })).toBeChecked();
    clearProgress();
  });

  it('nomme la page précédente comme la page suivante', () => {
    renderAt(middlePath);
    expect(screen.getByRole('link', { name: /^Page précédente/ })).toHaveTextContent(
      plainText(firstLesson.question),
    );
    expect(screen.getByRole('link', { name: /^Page suivante/ })).toHaveTextContent(
      plainText(followingLesson.question),
    );
  });

  it('mène au quiz depuis la dernière page d’une section', () => {
    renderAt(`/${section.slug}/${lastLesson.slug}`);
    expect(
      screen.getByRole('link', { name: /Vérifier ce que j’ai compris avec le quiz/ }),
    ).toHaveAttribute('href', `/${section.slug}/quiz`);
  });

  it('est accessible', async () => {
    const { container } = renderAt(richestLesson.path);
    await expectNoAccessibilityViolation(container);
  });
});

describe('un quiz', () => {
  it('explique la réponse puis passe à la suite', async () => {
    const user = userEvent.setup();
    const question = section.quiz[0];
    const wrong = question?.choices.find((choice) => !choice.correct);
    if (!question || !wrong || section.quiz.length < 2) {
      throw new Error('Ce test demande deux questions, dont la première a une mauvaise réponse.');
    }
    renderAt(`/${section.slug}/quiz`);

    expect(screen.getByRole('button', { name: 'Vérifier ma réponse' })).toBeDisabled();
    await user.click(
      screen.getByRole(question.multiple ? 'checkbox' : 'radio', {
        name: textPattern(stripInline(wrong.text), true),
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Vérifier ma réponse' }));

    expect(plainText(document.body.textContent)).toContain(plainText(stripInline(wrong.feedback)));
    await user.click(screen.getByRole('button', { name: 'Question suivante' }));
    expect(screen.getByText(`Question 2 sur ${section.quiz.length}`)).toBeInTheDocument();
  });
});

describe('la boîte à outils', () => {
  it('range chaque outil dans un seul groupe', () => {
    const grouped = TOOL_GROUPS.flatMap((group) => group.tools.map((tool) => tool.id));
    expect([...grouped].sort()).toEqual(TOOLS.map((tool) => tool.id).sort());
  });

  it('nomme l’outil APA par ce qu’il fait, sans le mot « générateur »', () => {
    renderAt('/outils');
    expect(screen.getByRole('link', { name: /Mettre ma référence en APA/ })).toHaveAttribute(
      'href',
      '/outils/generateur-apa',
    );
    expect(screen.queryByText(/générateur/i)).not.toBeInTheDocument();
  });

  it('ouvre l’outil APA depuis son ancienne adresse, avec son nouveau titre', () => {
    renderAt('/outils/generateur-apa');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Mettre ma référence en APA',
    );
  });

  it('nomme les groupes selon ce que la personne veut faire', () => {
    renderAt('/outils');
    for (const group of TOOL_GROUPS) {
      expect(screen.getByRole('heading', { name: group.title })).toBeInTheDocument();
    }
  });
});

describe('les ressources conseillées', () => {
  it('range chaque ressource sous sa rubrique et l’ouvre dans un nouvel onglet', () => {
    renderAt('/ressources');
    for (const group of resourceGroups()) {
      const section = screen
        .getByRole('heading', { level: 2, name: group.title })
        .closest('section');
      if (!section) throw new Error(`rubrique sans section : ${group.title}`);
      for (const resource of group.resources) {
        const link = within(section).getByRole('link', {
          name: (name) =>
            name.replace(/\s*\(s’ouvre dans un nouvel onglet\)$/, '') === resource.label,
        });
        expect(link).toHaveAttribute('href', resource.url);
        expect(link).toHaveAttribute('target', '_blank');
      }
    }
  });

  it('n’affiche que les rubriques qui ont des ressources', () => {
    renderAt('/ressources');
    const shown = RESOURCE_CATEGORIES.filter((category) =>
      RESOURCES.some((resource) => resource.category === category.id),
    );
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(shown.map((category) => category.title));
  });

  it('s’ouvre depuis la boîte à outils et depuis le pied de page', () => {
    renderAt('/outils');
    const links = screen.getAllByRole('link', { name: /^Ressources conseillées/ });
    expect(links).toHaveLength(2);
    for (const link of links) expect(link).toHaveAttribute('href', '/ressources');
  });

  it('est accessible', async () => {
    const { container } = renderAt('/ressources');
    await expectNoAccessibilityViolation(container);
  });
});

describe('les outils', () => {
  it.each(TOOLS.map((tool) => [tool.title, tool.slug] as const))(
    '%s s’ouvre',
    async (title, slug) => {
      const { container } = renderAt(`/outils/${slug}`);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(title);
      await waitFor(() => expect(screen.queryByText(/Chargement/)).not.toBeInTheDocument(), {
        timeout: 5000,
      });
      await expectNoAccessibilityViolation(container);
    },
  );
});

describe('les pages de service', () => {
  it('affiche une page inconnue sans planter', () => {
    renderAt('/page-qui-nexiste-pas');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cette page n’existe pas');
  });

  it('cherche dans le glossaire', async () => {
    const user = userEvent.setup();
    renderAt('/glossaire');
    await user.type(screen.getByRole('searchbox', { name: 'Filtrer cette liste' }), 'thesaurus');
    expect(screen.getByText('Thésaurus')).toBeInTheDocument();
    expect(screen.queryByText('DOI')).not.toBeInTheDocument();
  });

  it('laisse la page sur le mot visé par un lien vers le glossaire', async () => {
    const scrollToTop = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const scrollToWord = vi.fn();
    Element.prototype.scrollIntoView = scrollToWord;
    const router = createMemoryRouter(routes, { initialEntries: ['/aide'] });
    render(<RouterProvider router={router} />);
    scrollToTop.mockClear();

    await act(() => router.navigate('/glossaire#doi'));

    expect(scrollToWord).toHaveBeenCalled();
    expect(scrollToTop).not.toHaveBeenCalled();
    scrollToTop.mockRestore();
  });

  it('donne les contacts des documentalistes', () => {
    renderAt('/aide');
    expect(
      screen.getByRole('link', { name: 'bibliotheque-crr@ch-le-vinatier.fr' }),
    ).toHaveAttribute('href', 'mailto:bibliotheque-crr@ch-le-vinatier.fr');
  });
});
