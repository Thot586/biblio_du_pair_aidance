import { editorial } from '@/content/editorial';
import { BlockList } from './BlockList';

/** Les rubriques ajoutées dans l’atelier s’affichent après le contenu de la page. */
export function PageBlocks({ page }: { page: keyof typeof editorial.pageBlocks }) {
  const blocks = editorial.pageBlocks[page];
  return blocks.length > 0 ? <BlockList blocks={blocks} /> : null;
}
