import { course } from '@/content/course';
import { glossary } from '@/content/glossary';
import { PAGE_TEXTS } from '@/content/pages';
import { RESOURCES } from '@/content/resources';
import type { Block, Lesson } from '@/content/types';

/** Un texte du contenu, avec l'endroit où le corriger. */
export interface Located {
  where: string;
  text: string;
}

/** Tous les blocs d'une liste, y compris ceux repliés dans un « voir plus ». */
export function allBlocks(blocks: readonly Block[]): Block[] {
  return blocks.flatMap((block) =>
    block.kind === 'more' ? [block, ...allBlocks(block.blocks)] : [block],
  );
}

/** Tous les textes d'un bloc, y compris ceux repliés dans un « voir plus ». */
export function blockTexts(block: Block): string[] {
  switch (block.kind) {
    case 'paragraph':
    case 'heading':
      return [block.text];
    case 'list':
      return block.items;
    case 'callout':
      return [block.title, ...block.text];
    case 'more':
      return [block.title, ...block.blocks.flatMap(blockTexts)];
    case 'table':
      return [block.caption, ...block.headers, ...block.rows.flatMap((row) => row.cells)];
    case 'compare':
      return [block.before.text, block.after.text, block.why ?? ''];
    case 'links':
      return block.links.flatMap((link) => [link.label, link.description ?? '']);
    case 'display':
      return [block.label];
    case 'reference':
      return [block.label ?? '', block.reference, block.inText ?? ''];
    case 'scene':
    case 'tool':
      return [];
  }
}

export function lessonTexts(lesson: Lesson): string[] {
  return [lesson.summary, ...lesson.blocks.flatMap(blockTexts), ...lesson.takeaways];
}

/** Les textes où un terme peut être survolé : les titres, eux, restent du texte simple. */
export function markableTexts(block: Block): string[] {
  switch (block.kind) {
    case 'paragraph':
      return [block.text];
    case 'list':
      return block.items;
    case 'callout':
      return block.text;
    case 'more':
      return block.blocks.flatMap(markableTexts);
    case 'table':
      return block.rows.flatMap((row) => row.cells);
    case 'compare':
      return [block.before.text, block.after.text, block.why ?? ''];
    default:
      return [];
  }
}

export function lessonMarkableTexts(lesson: Lesson): string[] {
  return [lesson.summary, ...lesson.blocks.flatMap(markableTexts), ...lesson.takeaways];
}

export const allLessons = course.flatMap((section) =>
  section.lessons.map((lesson) => ({ section, lesson, path: `/${section.slug}/${lesson.slug}` })),
);

export const quizTexts: Located[] = course.flatMap((section) =>
  section.quiz.flatMap((question) =>
    [question.prompt, ...question.choices.flatMap((choice) => [choice.text, choice.feedback])].map(
      (text) => ({ where: `/${section.slug}/quiz : ${question.id}`, text }),
    ),
  ),
);

export const resourceTexts: Located[] = RESOURCES.map((resource) => ({
  where: `ressources : ${resource.label}`,
  text: resource.description ?? '',
}));

/** Les phrases fixes des pages qui acceptent le gras, les liens et les mots du glossaire. */
export const pageTexts: Located[] = [
  { where: 'accueil', text: PAGE_TEXTS.home.lead },
  { where: 'accueil', text: PAGE_TEXTS.home.courseIntro },
  { where: 'aide', text: PAGE_TEXTS.help.intro },
  { where: 'aide', text: PAGE_TEXTS.help.university.text },
  { where: 'à propos', text: PAGE_TEXTS.about.credits },
  { where: 'sources', text: PAGE_TEXTS.sources.intro },
  { where: 'glossaire', text: PAGE_TEXTS.glossary.intro },
  { where: 'ressources', text: PAGE_TEXTS.resources.intro },
];

/** Tout ce que le site affiche du contenu modifiable, leçons comprises. */
export const everyText: Located[] = [
  ...allLessons.flatMap(({ lesson, path }) =>
    lessonTexts(lesson).map((text) => ({ where: path, text })),
  ),
  ...course.map((section) => ({ where: `/${section.slug}`, text: section.promise })),
  ...quizTexts,
  ...resourceTexts,
  ...pageTexts,
  ...glossary.flatMap((entry) => [
    { where: `glossaire : ${entry.id}`, text: entry.definition },
    { where: `glossaire : ${entry.id}`, text: entry.detail },
  ]),
];

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Sigles : la casse compte. Mots courants : elle ne compte pas. */
export function formPattern(form: string): RegExp {
  const flags = form === form.toUpperCase() || /[A-Z]/.test(form.slice(1)) ? 'u' : 'iu';
  return new RegExp(`(?<![\\p{L}-])${escapeRegExp(form)}(?![\\p{L}-])`, flags);
}
