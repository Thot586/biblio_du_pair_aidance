import data from './data/ressources.json';
import { normalize } from './load';
import type { Resource, ResourceCategory } from './types';

export interface ResourceCategoryInfo {
  id: ResourceCategory;
  title: string;
}

/**
 * Les rubriques, dans l'ordre de la page. L'éditeur propose les mêmes : en ajouter une se fait
 * ici et dans `.pages.yml`, ce que vérifie un test.
 */
export const RESOURCE_CATEGORIES: readonly ResourceCategoryInfo[] = [
  { id: 'pair-aidance', title: 'Comprendre la pair-aidance' },
  { id: 'mots', title: 'Trouver mes mots' },
  { id: 'articles', title: 'Chercher des articles' },
  { id: 'documents', title: 'Trouver un mémoire, un livre ou un texte de loi' },
  { id: 'trier', title: 'Lire et trier mes documents' },
  { id: 'citer', title: 'Citer mes sources' },
  { id: 'ia', title: 'Utiliser une IA avec prudence' },
  { id: 'apprendre', title: 'Apprendre à chercher' },
];

export const RESOURCES = normalize(data) as readonly Resource[];

/** Les rubriques qui ont au moins une ressource, chacune dans l'ordre choisi dans l'éditeur. */
export function resourceGroups(): (ResourceCategoryInfo & { resources: Resource[] })[] {
  return RESOURCE_CATEGORIES.map((category) => ({
    ...category,
    resources: RESOURCES.filter((resource) => resource.category === category.id),
  })).filter((group) => group.resources.length > 0);
}
