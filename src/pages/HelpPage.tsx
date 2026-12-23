import { PageBlocks } from '@/features/content-blocks/PageBlocks';
import { CONTACT_PLACES } from '@/content/contacts';
import { editorial } from '@/content/editorial';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { ExternalLink } from '@/shared/ui/ExternalLink';
import styles from './SimplePage.module.css';

const page = editorial.pages.help;

export function HelpPage() {
  usePageTitle(page.title);

  return (
    <article className={styles.page}>
      <h1>{page.title}</h1>
      <p>{page.introduction}</p>
      {CONTACT_PLACES.map((place) => (
        <section key={place.name}>
          <h2>{place.name}</h2>
          <p>{place.topics}</p>
          {place.details && <p>{place.details}</p>}
          <ul className={styles.list}>
            {place.people.map((person) => (
              <li key={person.email}>
                {person.name} : <a href={`mailto:${person.email}`}>{person.email}</a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section>
        <h2>{page.universityHeading}</h2>
        <p>{page.universityIntroduction}</p>
        <ul className={styles.list}>
          {page.universityLinks.map(({ label, url }) => (
            <li key={url}>
              <ExternalLink href={url}>{label}</ExternalLink>
            </li>
          ))}
        </ul>
      </section>
      <PageBlocks page="help" />
    </article>
  );
}
