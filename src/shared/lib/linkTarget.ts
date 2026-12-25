/** Les données éditoriales ne peuvent ouvrir que des pages du site, le Web ou une adresse mail. */
export function linkTarget(href: string): 'internal' | 'web' | 'email' | undefined {
  if (/[\s\\<>\p{Cc}\p{Cf}]/u.test(href)) return undefined;
  if (href.startsWith('/') && !href.startsWith('//')) return 'internal';
  if (/^mailto:[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/iu.test(href)) return 'email';
  if (!/^https?:\/\//u.test(href)) return undefined;

  try {
    const url = new URL(href);
    return url.hostname && !url.username && !url.password ? 'web' : undefined;
  } catch {
    return undefined;
  }
}
