import { PageBlocks } from '@/features/content-blocks/PageBlocks';
import { editorial } from '@/content/editorial';
import { TOOL_GROUPS } from '@/features/tools/catalog';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { LinkRow, LinkRowList } from '@/shared/ui/LinkRow';
import styles from './ToolboxPage.module.css';

const page = editorial.pages.tools;

export function ToolboxPage() {
  usePageTitle(page.title);

  return (
    <article className={styles.page}>
      <h1>{page.title}</h1>
      <p className={styles.lead}>{page.introduction}</p>
      {TOOL_GROUPS.map((group) => (
        <section key={group.title} className={styles.group}>
          <h2>{group.title}</h2>
          <LinkRowList>
            {group.tools.map((tool) => (
              <li key={tool.id}>
                <LinkRow to={`/outils/${tool.slug}`} title={tool.title}>
                  {tool.summary}
                </LinkRow>
              </li>
            ))}
          </LinkRowList>
        </section>
      ))}
      <PageBlocks page="tools" />
    </article>
  );
}
