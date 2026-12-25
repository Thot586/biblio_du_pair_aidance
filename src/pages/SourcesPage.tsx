import { PageBlocks } from '@/features/content-blocks/PageBlocks';
import { editorial } from '@/content/editorial';
import { CREDITS } from '@/content/sources';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { ExternalLink } from '@/shared/ui/ExternalLink';
import styles from './SimplePage.module.css';

const page = editorial.pages.sources;

export function SourcesPage() {
  usePageTitle(page.title);

  return (
    <article className={styles.page}>
      <h1>{page.title}</h1>
      <p>{page.introduction}</p>
      <ul className={styles.list}>
        {CREDITS.map((credit) => (
          <li key={credit.title}>
            {credit.url ? (
              <ExternalLink href={credit.url}>{credit.title}</ExternalLink>
            ) : (
              credit.title
            )}
            {credit.note && <> : {credit.note}</>}
          </li>
        ))}
      </ul>
      <PageBlocks page="sources" />
    </article>
  );
}
