/**
 * Les fichiers de `data/` sont écrits par l'éditeur Pages CMS. On y corrige ici ce que le
 * clavier produit et que la typographie du site refuse, pour qu'une saisie ordinaire ne
 * bloque jamais la publication.
 */

/** Champs techniques : jamais retouchés. */
const RAW_KEYS = new Set([
  'id',
  'slug',
  'kind',
  'scene',
  'tool',
  'tone',
  'url',
  'email',
  'to',
  'category',
]);

/** L'apostrophe droite tapée au clavier devient l'apostrophe typographique du site. */
export function typography(text: string): string {
  return text
    .replace(/(\p{L})'(\p{L})/gu, '$1\u2019$2')
    .replace(/ +/g, ' ')
    .trim();
}

export function normalize(value: unknown, key?: string): unknown {
  if (typeof value === 'string') return key && RAW_KEYS.has(key) ? value.trim() : typography(value);
  if (Array.isArray(value)) return value.map((item) => normalize(item, key));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, normalize(v, k)]));
  }
  return value;
}
