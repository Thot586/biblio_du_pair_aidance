import { PageBlocks } from '@/features/content-blocks/PageBlocks';
import { editorial } from '@/content/editorial';
import { SITE_SUBTITLE, SITE_TITLE } from '@/content/site';
import { Mosaic } from '@/features/mosaic/Mosaic';
import { NextStepCall } from '@/features/progress/NextStepCall';
import { ShortcutList } from '@/features/search/ShortcutList';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import styles from './HomePage.module.css';

const page = editorial.pages.home;

export function HomePage() {
  usePageTitle(page.title);

  return (
    <>
      <div className={styles.top}>
        <section className={styles.hero}>
          <h1 className={styles.title}>{SITE_TITLE}</h1>
          <p className={styles.subtitle}>{SITE_SUBTITLE}</p>
          <p className={styles.lead}>{page.introduction}</p>
          <NextStepCall />
        </section>

        <section aria-labelledby="titre-raccourcis" className={styles.urgent}>
          <h2 id="titre-raccourcis">{page.shortcutsHeading}</h2>
          <ShortcutList />
        </section>
      </div>

      <section aria-labelledby="titre-parcours" className={styles.block}>
        <h2 id="titre-parcours">{page.courseHeading}</h2>
        <p className={styles.intro}>{page.courseIntroduction}</p>
        <Mosaic />
      </section>
      <PageBlocks page="home" />
    </>
  );
}
