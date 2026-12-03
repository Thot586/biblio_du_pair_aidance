/**
 * La relecture : les règles d'écriture du site. Ces tests ne bloquent pas la publication, pour
 * qu'une correction faite dans l'éditeur paraisse tout de suite. Leurs remarques arrivent dans un
 * ticket GitHub (`.github/workflows/pages.yml`), et `npm run check` les montre en local.
 */
import { stripInline } from '@/shared/ui/inlineText/parseInline';
import {
  allLessons,
  everyText,
  formPattern,
  lessonMarkableTexts,
  lessonTexts,
  pageTexts,
  quizTexts,
  resourceTexts,
} from '@/test/content';
import { course } from './course';
import { glossary } from './glossary';
import { RESOURCES } from './resources';

/** Les textes que l'on lit en suivant le parcours. */
const readTexts = [
  ...allLessons.flatMap(({ lesson, path }) =>
    lessonTexts(lesson).map((text) => ({ where: path, text })),
  ),
  ...quizTexts,
  ...resourceTexts,
  ...pageTexts,
];

describe('relecture du glossaire', () => {
  it('donne une explication courte, un détail et au moins une forme pour chaque terme', () => {
    const thin = glossary.flatMap((entry) => [
      ...(entry.definition.length > 10 ? [] : [`${entry.id} : définition trop courte`]),
      ...(entry.detail.length > 10 ? [] : [`${entry.id} : détail trop court`]),
      ...(entry.forms.length > 0 ? [] : [`${entry.id} : aucune forme du mot`]),
    ]);
    expect(thin).toEqual([]);
  });

  it('rend chaque mot technique survolable une fois par page', () => {
    const pages = [
      ...allLessons.map(({ lesson, path }) => ({
        where: path,
        texts: lessonMarkableTexts(lesson),
      })),
      { where: '/ressources', texts: resourceTexts.map(({ text }) => text) },
    ];
    const missing = pages.flatMap(({ where, texts }) => {
      const raw = texts.join('\n');
      const plain = texts.map(stripInline).join('\n');
      return glossary
        .filter((entry) => entry.forms.some((form) => formPattern(form).test(plain)))
        .filter((entry) => !raw.includes(`[[${entry.id}`))
        .map((entry) => `${where} : marquer ${entry.id}`);
    });
    expect(missing).toEqual([]);
  });
});

describe('relecture de la mise en forme', () => {
  it('ne laisse aucune marque de mise en forme à l’écran', () => {
    const shown = everyText.filter(({ text }) => /\[\[|\]\]|\*\*|\]\(/.test(stripInline(text)));
    expect(shown.map(({ where, text }) => `${where} : ${text.slice(0, 70)}`)).toEqual([]);
  });

  it('respecte la typographie', () => {
    const faults = readTexts
      .filter(({ text }) => /[a-zà-ÿ]'[a-zà-ÿ]/i.test(text) || text.includes('·'))
      .map(({ where, text }) => `${where} : ${text.slice(0, 70)}`);
    expect(faults).toEqual([]);
  });

  it('garde des phrases faciles à lire', () => {
    const tooLong = readTexts.flatMap(({ where, text }) =>
      stripInline(text)
        .split(/(?<=[.!?…])\s+/)
        .filter((sentence) => sentence.split(/\s+/).length > 42)
        .map((sentence) => `${where} : ${sentence}`),
    );
    expect(tooLong).toEqual([]);
  });
});

describe('relecture des leçons', () => {
  it('ont un titre en forme de question, une réponse courte et des points à retenir', () => {
    const faults = allLessons.flatMap(({ lesson, path }) => [
      ...(lesson.question.trim().endsWith('?')
        ? []
        : [`${path} : le titre n’est pas une question`]),
      ...(stripInline(lesson.summary).length <= 340
        ? []
        : [`${path} : réponse courte trop longue`]),
      ...(lesson.takeaways.length >= 2 && lesson.takeaways.length <= 4
        ? []
        : [`${path} : ${lesson.takeaways.length} points à retenir (de 2 à 4)`]),
    ]);
    expect(faults).toEqual([]);
  });

  it('n’appellent pas un outil « générateur »', () => {
    const found = allLessons.flatMap(({ lesson, path }) =>
      lessonTexts(lesson)
        .filter((text) => /générateur/i.test(text))
        .map((text) => `${path} : ${text.slice(0, 70)}`),
    );
    expect(found).toEqual([]);
  });
});

describe('relecture des quiz', () => {
  it('ont au moins quatre questions, chacune avec une explication', () => {
    const faults = course.flatMap((section) => [
      ...(section.quiz.length >= 4 ? [] : [`${section.slug} : ${section.quiz.length} questions`]),
      ...section.quiz.flatMap((question) =>
        question.choices
          .filter((choice) => choice.feedback.length <= 5)
          .map(() => `${section.slug}/${question.id} : explication manquante`),
      ),
    ]);
    expect(faults).toEqual([]);
  });
});

describe('relecture des ressources', () => {
  it('ont une précision courte, sans point final', () => {
    const faults = RESOURCES.filter((resource) => resource.description?.trim().endsWith('.')).map(
      (resource) => resource.label,
    );
    expect(faults).toEqual([]);
  });
});
