import { PageBlocks } from '@/features/content-blocks/PageBlocks';
import { useMemo, useState } from 'react';
import { editorial } from '@/content/editorial';
import { glossary } from '@/content/glossary';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { normalizeForSearch } from '@/shared/lib/text';
import { InlineText } from '@/shared/ui/InlineText';
import styles from './GlossaryPage.module.css';

const page = editorial.pages.glossary;

export function GlossaryPage() {
  usePageTitle(page.title);
  const [search, setSearch] = useState('');

  const entries = useMemo(() => {
    const needle = normalizeForSearch(search);
    if (!needle) return glossary;
    return glossary.filter((entry) =>
      normalizeForSearch(`${entry.term} ${entry.definition}`).includes(needle),
    );
  }, [search]);

  return (
    <article className={styles.page}>
      <h1>{page.title}</h1>
      <p>{page.introduction}</p>
      <label className={styles.search}>
        {page.filterLabel}
        <input
          type="search"
          className="lx-champ"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      {entries.length === 0 ? (
        <p>{page.empty}</p>
      ) : (
        <dl className={styles.list}>
          {entries.map((entry) => (
            <div key={entry.id} id={entry.id} className={styles.entry}>
              <dt className={styles.term}>{entry.term}</dt>
              <dd className={styles.definition}>
                <InlineText text={entry.definition} /> <InlineText text={entry.detail} />
              </dd>
            </div>
          ))}
        </dl>
      )}
      <PageBlocks page="glossary" />
    </article>
  );
}
