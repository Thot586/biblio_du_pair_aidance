import { PAGE_TEXTS } from '@/content/pages';
import { SITE_SUBTITLE, SITE_TITLE } from '@/content/site';
import { Mosaic } from '@/features/mosaic/Mosaic';
import { NextStepCall } from '@/features/progress/NextStepCall';
import { ShortcutList } from '@/features/search/ShortcutList';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { InlineText } from '@/shared/ui/InlineText';
import styles from './HomePage.module.css';

export function HomePage() {
  const { home } = PAGE_TEXTS;
  usePageTitle('Accueil');

  return (
    <>
      <div className={styles.top}>
        <section className={styles.hero}>
          <h1 className={styles.title}>{SITE_TITLE}</h1>
          <p className={styles.subtitle}>{SITE_SUBTITLE}</p>
          <p className={styles.lead}>
            <InlineText text={home.lead} />
          </p>
          <NextStepCall />
        </section>

        <section aria-labelledby="titre-raccourcis" className={styles.urgent}>
          <h2 id="titre-raccourcis">{home.shortcutsTitle}</h2>
          <ShortcutList />
        </section>
      </div>

      <section aria-labelledby="titre-parcours" className={styles.block}>
        <h2 id="titre-parcours">{home.courseTitle}</h2>
        <p className={styles.intro}>
          <InlineText text={home.courseIntro} />
        </p>
        <Mosaic />
      </section>
    </>
  );
}
