import { CONTACT_PLACES } from '@/content/contacts';
import { PAGE_TEXTS } from '@/content/pages';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { ExternalLink } from '@/shared/ui/ExternalLink';
import { InlineText } from '@/shared/ui/InlineText';
import styles from './SimplePage.module.css';

export function HelpPage() {
  const { help } = PAGE_TEXTS;
  usePageTitle('Qui peut m’aider ?');

  return (
    <article className={styles.page}>
      <h1>Qui peut m’aider ?</h1>
      <p>
        <InlineText text={help.intro} />
      </p>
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
        <h2>{help.university.title}</h2>
        <p>
          <InlineText text={help.university.text} />
        </p>
        <ul className={styles.list}>
          {help.university.links.map((link) => (
            <li key={link.url}>
              <ExternalLink href={link.url}>{link.label}</ExternalLink>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
