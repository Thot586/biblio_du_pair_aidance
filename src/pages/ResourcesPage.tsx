import { PAGE_TEXTS } from '@/content/pages';
import { resourceGroups } from '@/content/resources';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { ExternalLink } from '@/shared/ui/ExternalLink';
import { InlineText } from '@/shared/ui/InlineText';
import styles from './ResourcesPage.module.css';
import simple from './SimplePage.module.css';

export function ResourcesPage() {
  usePageTitle('Ressources conseillées');

  return (
    <article className={simple.page}>
      <h1>Ressources conseillées</h1>
      <p>
        <InlineText text={PAGE_TEXTS.resources.intro} />
      </p>
      {resourceGroups().map((group) => (
        <section key={group.id} className={styles.group}>
          <h2>{group.title}</h2>
          <ul className={simple.list}>
            {group.resources.map((resource) => (
              <li key={resource.url}>
                <ExternalLink href={resource.url}>{resource.label}</ExternalLink>
                {resource.description && (
                  <>
                    {' '}
                    : <InlineText text={resource.description} />
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}
