import { Link } from 'react-router';
import { editorial } from '@/content/editorial';
import { LICENCE } from '@/content/licence';
import { AUTHORS, SITE_FULL_TITLE } from '@/content/site';
import { DisplaySettingsLink } from '@/features/preferences/DisplaySettingsLink';
import styles from './Footer.module.css';

const LOGOS = [
  {
    file: 'universite-lyon-1.svg',
    width: 106,
    height: 120,
    alt: 'Université Claude Bernard Lyon 1',
    href: 'https://www.univ-lyon1.fr/',
  },
  {
    file: 'le-vinatier.png',
    width: 696,
    height: 251,
    alt: 'Le Vinatier, psychiatrie universitaire Lyon Métropole',
    href: 'https://www.ch-le-vinatier.fr/',
  },
  {
    file: 'centre-ressource-rehabilitation.png',
    width: 228,
    height: 130,
    alt: 'Centre ressource de réhabilitation psychosociale',
    href: 'https://centre-ressource-rehabilitation.org/',
  },
] as const;

export function Footer() {
  return (
    <footer className={`lx-bande lx-bande--bas ${styles.footer}`}>
      <div className={styles.inner}>
        <div className={styles.text}>
          <p className={styles.title}>{SITE_FULL_TITLE}</p>
          <p>
            {editorial.pages.about.authorsLabel} : {AUTHORS.join(' et ')}.
          </p>
          <p>
            Textes et animations sous licence{' '}
            <a href={LICENCE.url} target="_blank" rel="license noreferrer">
              {LICENCE.name}
            </a>
            .
          </p>
          <p className={styles.links}>
            <Link to="/sources">{editorial.pages.sources.title}</Link>
            <Link to="/aide">{editorial.pages.help.title}</Link>
            <Link to="/a-propos">{editorial.pages.about.title}</Link>
            <DisplaySettingsLink>Affichage : texte, police, couleurs</DisplaySettingsLink>
          </p>
        </div>
        <ul className={styles.logos}>
          {LOGOS.map((logo) => (
            <li key={logo.file}>
              <a href={logo.href} target="_blank" rel="noreferrer">
                <img
                  src={`${import.meta.env.BASE_URL}logos/${logo.file}`}
                  alt={logo.alt}
                  width={logo.width}
                  height={logo.height}
                  loading="lazy"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
