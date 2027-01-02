import { PageBlocks } from '@/features/content-blocks/PageBlocks';
import { AUTHOR_CONTACT } from '@/content/contacts';
import { editorial } from '@/content/editorial';
import { LICENCE } from '@/content/licence';
import { AUTHORS, LAST_CHECKED, SITE_FULL_TITLE } from '@/content/site';
import { DisplaySettingsLink } from '@/features/preferences/DisplaySettingsLink';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { InlineText } from '@/shared/ui/InlineText';
import styles from './SimplePage.module.css';

const page = editorial.pages.about;

export function AboutPage() {
  usePageTitle(page.title);

  return (
    <article className={styles.page}>
      <h1>{page.title}</h1>
      <p>{SITE_FULL_TITLE}.</p>

      <h2>{page.authorsHeading}</h2>
      <p>
        {page.authorsLabel} : {AUTHORS.join(' et ')}.
      </p>
      <p>
        <InlineText text={page.sources} />{' '}
        <a href={`mailto:${AUTHOR_CONTACT.email}`}>{AUTHOR_CONTACT.email}</a>.
      </p>

      <h2>Droits</h2>
      <p>
        Les textes et les animations de ce site sont sous licence{' '}
        <a href={LICENCE.url} target="_blank" rel="license noreferrer">
          {LICENCE.name}
        </a>
        . Vous pouvez les partager et les adapter si vous citez les auteurs, sans usage commercial
        et avec la même licence. Les documents d’autres auteurs et les logos gardent leurs propres
        droits.
      </p>

      <h2>{page.privacyHeading}</h2>
      <ul className={styles.list}>
        <li>{page.privacySummary}</li>
        <li>
          {page.localBeforeDisplay} <DisplaySettingsLink>Affichage</DisplaySettingsLink>
          {page.localAfterDisplay}
        </li>
        <li>
          <InlineText text={page.crossref} />
        </li>
        <li>
          <InlineText text={page.hosting} />
        </li>
      </ul>

      <h2>{page.accessibilityHeading}</h2>
      <p>
        {page.accessibilityBeforeDisplay} <DisplaySettingsLink>Affichage</DisplaySettingsLink>{' '}
        {page.accessibilityAfterDisplay}
      </p>

      <h2>{page.updateHeading}</h2>
      <p>
        {page.updateBeforeDate} {LAST_CHECKED}.
      </p>
      <PageBlocks page="about" />
    </article>
  );
}
