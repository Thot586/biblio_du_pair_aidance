/**
 * La structure du contenu : ce qui casserait une page ou un lien. Ces tests bloquent la
 * publication. Le style (longueur des phrases, typographie, mots du glossaire) est relu par
 * `editorial.test.ts`, qui signale sans bloquer.
 */
import { TOOLS } from '@/features/tools/catalog';
import { sceneLoaders } from '@/scenes/registry';
import {
  allBlocks,
  allLessons,
  everyText,
  lessonTexts,
  pageTexts,
  quizTexts,
  resourceTexts,
} from '@/test/content';
import { course } from './course';
import { glossary } from './glossary';
import { RESOURCE_CATEGORIES, RESOURCES } from './resources';
import { SHORTCUTS } from './shortcuts';
import config from '../../.pages.yml?raw';
import type { Block } from './types';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

describe('le glossaire', () => {
  it('a un identifiant unique et une définition pour chaque terme', () => {
    const ids = glossary.map((entry) => entry.id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
    for (const entry of glossary) {
      expect(entry.id, entry.term).toMatch(SLUG);
      expect(entry.term.trim(), entry.id).not.toBe('');
      expect(entry.definition.trim(), entry.id).not.toBe('');
    }
  });

  it('couvre tous les termes marqués dans le contenu', () => {
    const ids = new Set(glossary.map((entry) => entry.id));
    const unknown = everyText.flatMap(({ where, text }) =>
      [...text.matchAll(/\[\[([^\]|]+)/g)]
        .map((match) => match[1] ?? '')
        .filter((id) => !ids.has(id))
        .map((id) => `${where} : ${id}`),
    );
    expect(unknown).toEqual([]);
  });
});

describe('les leçons', () => {
  it('ont des adresses bien formées et uniques', () => {
    for (const { section, lesson, path } of allLessons) {
      expect(section.slug, path).toMatch(SLUG);
      expect(lesson.slug, path).toMatch(SLUG);
    }
    const paths = allLessons.map(({ path }) => path);
    expect(paths.filter((path, index) => paths.indexOf(path) !== index)).toEqual([]);
  });

  it('ont tout ce que leur page affiche', () => {
    for (const section of course) {
      expect(section.question.trim(), section.slug).not.toBe('');
      expect(section.shortTitle.trim(), section.slug).not.toBe('');
      expect(section.lessons.length, section.slug).toBeGreaterThan(0);
    }
    for (const { lesson, path } of allLessons) {
      expect(lesson.question.trim(), path).not.toBe('');
      expect(lesson.summary.trim(), path).not.toBe('');
      expect(lesson.minutes, path).toBeGreaterThan(0);
    }
  });

  it('n’emploient que des liens internes valides', () => {
    const lessonPaths = new Set(allLessons.map(({ path }) => path));
    const sectionPaths = new Set(course.map((section) => `/${section.slug}`));
    const toolPaths = new Set(TOOLS.map((tool) => `/outils/${tool.slug}`));
    const pages = ['/aide', '/glossaire', '/sources', '/ressources', '/a-propos', '/outils'];
    const known = new Set([...lessonPaths, ...sectionPaths, ...toolPaths, ...pages]);

    const texts = [
      ...allLessons.flatMap(({ lesson, path }) =>
        lessonTexts(lesson).map((text) => ({ where: path, text })),
      ),
      ...quizTexts,
      ...resourceTexts,
      ...pageTexts,
    ];
    const broken = [
      ...texts.flatMap(({ where, text }) =>
        [...text.matchAll(/\]\((\/[^)]+)\)/g)]
          .map((match) => match[1] ?? '')
          .filter((link) => !known.has(link))
          .map((link) => `${where} : ${link}`),
      ),
      ...SHORTCUTS.filter((shortcut) => !known.has(shortcut.to)).map(
        (shortcut) => `raccourci : ${shortcut.to}`,
      ),
    ];
    expect(broken).toEqual([]);
  });

  it('utilisent des animations et des outils qui existent', () => {
    const toolIds = new Set(TOOLS.map((tool) => tool.id));
    const missing = allLessons.flatMap(({ lesson, path }) =>
      allBlocks(lesson.blocks).flatMap((block: Block) => {
        if (block.kind === 'scene' && !sceneLoaders[block.scene])
          return [`${path} : ${block.scene}`];
        if (block.kind === 'tool' && !toolIds.has(block.tool)) return [`${path} : ${block.tool}`];
        return [];
      }),
    );
    expect(missing).toEqual([]);
  });
});

describe('les quiz', () => {
  it('ont des questions auxquelles on peut répondre', () => {
    for (const section of course) {
      expect(section.quiz.length, section.slug).toBeGreaterThan(0);
      const ids = section.quiz.map((question) => question.id);
      expect(new Set(ids).size, section.slug).toBe(ids.length);
      for (const question of section.quiz) {
        const label = `${section.slug}/${question.id}`;
        const correct = question.choices.filter((choice) => choice.correct).length;
        expect(question.choices.length, label).toBeGreaterThanOrEqual(2);
        if (question.multiple) expect(correct, label).toBeGreaterThanOrEqual(1);
        else expect(correct, label).toBe(1);
      }
    }
  });
});

describe('les ressources conseillées', () => {
  it('ont un nom en texte simple, une adresse complète et une rubrique connue', () => {
    const categories = new Set(RESOURCE_CATEGORIES.map((category) => category.id));
    const faults = RESOURCES.flatMap((resource) => [
      ...(resource.label.trim() && !/\[\[|\*\*|\]\(/.test(resource.label)
        ? []
        : [`nom : ${resource.label}`]),
      ...(/^https?:\/\/\S+$/.test(resource.url) ? [] : [`adresse : ${resource.url}`]),
      ...(categories.has(resource.category) ? [] : [`rubrique : ${resource.category}`]),
    ]);
    expect(faults).toEqual([]);
  });

  it('ont des noms et des adresses tous différents', () => {
    const labels = RESOURCES.map((resource) => resource.label);
    const urls = RESOURCES.map((resource) => resource.url);
    expect(labels.filter((label, index) => labels.indexOf(label) !== index)).toEqual([]);
    expect(urls.filter((url, index) => urls.indexOf(url) !== index)).toEqual([]);
  });
});

describe('l’éditeur de contenu', () => {
  const values = new Set([...config.matchAll(/value: ([\w-]+)/g)].map((match) => match[1]));

  it('propose les animations, les outils et les rubriques du code', () => {
    const expected = [
      ...Object.keys(sceneLoaders),
      ...TOOLS.map((tool) => tool.id),
      ...RESOURCE_CATEGORIES.map((category) => category.id),
    ];
    expect(expected.filter((value) => !values.has(value))).toEqual([]);
  });

  it('sait modifier chaque sorte de bloc, dans une page comme dans un « En savoir plus »', () => {
    const kinds = new Set(
      allLessons.flatMap(({ lesson }) => allBlocks(lesson.blocks).map((block) => block.kind)),
    );
    const missing = [...kinds].filter((kind) =>
      kind === 'more'
        ? !config.includes('- name: more')
        : config.split(`component: bloc-${kind}\n`).length - 1 < 2,
    );
    expect(missing).toEqual([]);
  });
});
