import type { ToolId } from './types';

// Les adresses des outils restent stables quand leurs titres changent.
export const TOOL_ROUTES: Record<ToolId, string> = {
  'atelier-question': 'atelier-question',
  'constructeur-equation': 'mes-mots-de-recherche',
  'choisir-outil': 'quel-outil',
  'mise-en-forme-apa': 'generateur-apa',
  'verifier-reference': 'verifier-une-reference',
  'preparer-prompt': 'preparer-ma-demande',
  'declaration-ia': 'declaration-ia',
};
