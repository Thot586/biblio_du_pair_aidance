/**
 * Le contenu affiché (publication du portail, brouillon de l'aperçu ou fichier du dépôt) se choisit
 * avant d'importer l'application : `editorial.ts` le lit une seule fois, à l'import.
 */
let content: object | undefined;
let draft = false;

export function chooseContent(next: object, options: { draft?: boolean } = {}): void {
  content = next;
  draft = options.draft === true;
}

export function chosenContent(): object {
  if (!content) throw new Error('Le contenu du site n’est pas encore choisi.');
  return content;
}

export function isDraft(): boolean {
  return draft;
}
