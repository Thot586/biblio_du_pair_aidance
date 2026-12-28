import { Link, useParams } from 'react-router';
import { findLesson, findSection, nextSection } from '@/content/course';
import { practiceFor } from '@/content/lessonPractice';
import { lessonKey, type Lesson, type Section } from '@/content/types';
import { BlockList } from '@/features/content-blocks/BlockList';
import { isLessonRead, setLessonRead, useProgress } from '@/features/progress/progressStore';
import { usePageTitle } from '@/shared/lib/usePageTitle';
import { frenchSpacing } from '@/shared/lib/text';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { Choice } from '@/shared/ui/Choice';
import { InlineText } from '@/shared/ui/InlineText';
import { MoreDetails } from '@/shared/ui/MoreDetails';
import { PagerLink } from '@/shared/ui/PagerLink';
import { NotFoundPage } from './NotFoundPage';
import styles from './LessonPage.module.css';

function SectionPageList({ section, current }: { section: Section; current: Lesson }) {
  const progress = useProgress();
  return (
    <ol className={styles.pageList}>
      {section.lessons.map((lesson) => (
        <li key={lesson.slug}>
          <Link
            to={`/${section.slug}/${lesson.slug}`}
            aria-current={lesson.slug === current.slug ? 'page' : undefined}
            data-read={isLessonRead(progress, lessonKey(section, lesson))}
          >
            {frenchSpacing(lesson.question)}
          </Link>
        </li>
      ))}
      {section.quiz.length > 0 && (
        <li>
          <Link to={`/${section.slug}/quiz`}>Le quiz</Link>
        </li>
      )}
    </ol>
  );
}

function LessonPager({ section, lesson }: { section: Section; lesson: Lesson }) {
  const index = section.lessons.indexOf(lesson);
  const previous = section.lessons[index - 1];
  const next = section.lessons[index + 1];
  const markRead = () => setLessonRead(lessonKey(section, lesson), true);

  return (
    <nav aria-label="Pages voisines" className={styles.pager}>
      {previous && (
        <PagerLink
          direction="previous"
          to={`/${section.slug}/${previous.slug}`}
          label="Page précédente"
          title={previous.question}
        />
      )}
      {next ? (
        <PagerLink
          primary
          direction="next"
          to={`/${section.slug}/${next.slug}`}
          label="Page suivante"
          title={next.question}
          onClick={markRead}
        />
      ) : (
        <LastPageLink section={section} onClick={markRead} />
      )}
    </nav>
  );
}

/** Après la dernière page : le quiz, sinon la section suivante, sinon le parcours. */
function LastPageLink({ section, onClick }: { section: Section; onClick: () => void }) {
  const next = nextSection(section);
  const [label, to, title] =
    section.quiz.length > 0
      ? ['Pour terminer', `/${section.slug}/quiz`, 'Vérifier ce que j’ai compris avec le quiz']
      : next
        ? ['Section suivante', `/${next.slug}`, next.question]
        : ['Pour terminer', '/', 'Retour au parcours'];
  return (
    <PagerLink primary direction="next" to={to} label={label} title={title} onClick={onClick} />
  );
}

export function LessonPage() {
  const { sectionSlug, lessonSlug } = useParams();
  const section = findSection(sectionSlug);
  const lesson = section && findLesson(section, lessonSlug);
  usePageTitle(lesson?.question ?? 'Page introuvable');
  const progress = useProgress();

  if (!section || !lesson) return <NotFoundPage />;

  const key = lessonKey(section, lesson);
  const practice = practiceFor(key, lesson);

  return (
    <div className={styles.layout} data-section-color={section.color}>
      <nav aria-label="Dans cette section" className={styles.rail}>
        <Link to={`/${section.slug}`} className={styles.railTitle}>
          {frenchSpacing(section.question)}
        </Link>
        <SectionPageList section={section} current={lesson} />
      </nav>

      <article className={styles.lesson} key={key}>
        <div className={styles.top}>
          <Breadcrumb
            crumbs={[
              { label: 'Parcours', to: '/' },
              { label: section.shortTitle, to: `/${section.slug}` },
              { label: lesson.question },
            ]}
          />
          <h1>{frenchSpacing(lesson.question)}</h1>
          <p className={styles.meta}>
            {frenchSpacing(section.shortTitle)} · Page {section.lessons.indexOf(lesson) + 1} sur{' '}
            {section.lessons.length}
          </p>
        </div>

        <section
          className={`lx-carte lx-carte--grande ${styles.essential}`}
          aria-labelledby="titre-essentiel"
        >
          <h2 id="titre-essentiel">L’essentiel</h2>
          {practice && (
            <p>
              <strong>Votre objectif</strong>
              <br />
              <InlineText text={practice.objectif} />
            </p>
          )}
          <p className={styles.summary}>
            <InlineText text={lesson.summary} />
          </p>
          <ul>
            {lesson.takeaways.map((takeaway) => (
              <li key={takeaway}>
                <InlineText text={takeaway} />
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.pagesOnPhone}>
          <MoreDetails title="Voir toutes les pages de cette section">
            <SectionPageList section={section} current={lesson} />
          </MoreDetails>
        </div>

        <BlockList blocks={lesson.blocks} />

        {practice && (
          <section aria-labelledby="titre-pratique" className={styles.practice}>
            <h2 id="titre-pratique">Vérifier en pratique</h2>
            <p>
              <InlineText text={practice.question} />
            </p>
            <MoreDetails title="Voir la proposition de réponse">
              <p>
                <InlineText text={practice.correction} />
              </p>
            </MoreDetails>
          </section>
        )}

        <div className={styles.end} data-print="hide">
          <Link className={styles.sectionLink} to={`/${section.slug}`}>
            Plan de la section · {frenchSpacing(section.shortTitle)}
          </Link>
          <div className={styles.readToggle}>
            <Choice
              type="checkbox"
              checked={isLessonRead(progress, key)}
              onChange={(event) => setLessonRead(key, event.target.checked)}
            >
              J’ai lu cette page
            </Choice>
          </div>
          <LessonPager section={section} lesson={lesson} />
        </div>
      </article>
    </div>
  );
}
