import { useLayoutEffect } from 'react';
import { PageBlocks } from '@/features/content-blocks/PageBlocks';
import { editorial } from '@/content/editorial';
import { SITE_SUBTITLE, SITE_TITLE } from '@/content/site';
import { Mosaic } from '@/features/mosaic/Mosaic';
import { preferencesStore } from '@/features/preferences/preferencesStore';
import { NextStepCall } from '@/features/progress/NextStepCall';
import { useProgress } from '@/features/progress/progressStore';
import { ShortcutList } from '@/features/search/ShortcutList';
import { useStore } from '@/shared/lib/createStore';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { regleLEcran } from '../../vendor/socle/ecran.js';
import styles from './HomePage.module.css';

const page = editorial.pages.home;

export function HomePage() {
  usePageTitle(page.title);
  const preferences = useStore(preferencesStore);
  const progress = useProgress();

  // Le module du socle mesure la page : le bouton et les situations tiennent sur le premier écran.
  useLayoutEffect(regleLEcran, [preferences, progress]);

  return (
    <>
      <div className={`ec-premier ${styles.top}`}>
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
