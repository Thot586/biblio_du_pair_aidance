/** Les seules adresses de fichiers admises : une pièce passée par le portail, au nom de son empreinte. */
const PUBLISHED_FILE = /^https:\/\/fichiers\.fenohasina\.fr\/[0-9a-f]{64}\.(pdf|png|jpg|webp)$/u;

export type PublishedExtension = 'pdf' | 'png' | 'jpg' | 'webp';

export function publishedExtension(url: string): PublishedExtension | undefined {
  return PUBLISHED_FILE.exec(url)?.[1] as PublishedExtension | undefined;
}
