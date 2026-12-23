import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { linkTarget } from '@/shared/lib/linkTarget';

/** Un lien vers un autre site s’ouvre à part, pour ne pas perdre sa place dans le cours. */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  const target = linkTarget(href);
  if (target === 'internal') return <Link to={href}>{children}</Link>;
  if (target === 'email') return <a href={href}>{children}</a>;
  if (!target) return children;
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
      <span className="visually-hidden"> (s’ouvre dans un nouvel onglet)</span>
    </a>
  );
}
