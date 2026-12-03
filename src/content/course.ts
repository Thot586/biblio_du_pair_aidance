import citer from './data/sections/6-citer.json';
import commencer from './data/sections/1-commencer.json';
import ia from './data/sections/7-ia.json';
import mots from './data/sections/3-mots.json';
import ouChercher from './data/sections/4-ou-chercher.json';
import question from './data/sections/2-question.json';
import trier from './data/sections/5-trier.json';
import { normalize } from './load';
import type { Lesson, Section } from './types';

/**
 * L'ordre conseillé. Chaque section se lit aussi seule. Les fichiers sont numérotés pour que
 * l'éditeur les range dans cet ordre.
 */
export const course: readonly Section[] = [
  commencer,
  question,
  mots,
  ouChercher,
  trier,
  citer,
  ia,
].map((data) => normalize(data) as Section);

export function findSection(slug: string | undefined): Section | undefined {
  return course.find((section) => section.slug === slug);
}

export function findLesson(section: Section, slug: string | undefined): Lesson | undefined {
  return section.lessons.find((lesson) => lesson.slug === slug);
}

export function previousSection(section: Section): Section | undefined {
  return course[course.indexOf(section) - 1];
}

export function nextSection(section: Section): Section | undefined {
  return course[course.indexOf(section) + 1];
}

/** Temps de lecture d'une section, en minutes, sans compter le quiz. */
export function sectionMinutes(section: Section): number {
  return section.lessons.reduce((total, lesson) => total + lesson.minutes, 0);
}

/** Temps de lecture de tout le parcours, en minutes. */
export function courseMinutes(): number {
  return course.reduce((total, section) => total + sectionMinutes(section), 0);
}

export function lessonCount(): number {
  return course.reduce((total, section) => total + section.lessons.length, 0);
}
