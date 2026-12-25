import { isDraft } from '@/content/chosen';
import styles from './SimplePage.module.css';

/** Un brouillon incomplet peut faire tomber une page : on le dit à la personne qui l'écrit. */
function DraftError() {
  return (
    <main className={styles.page} style={{ margin: '0 auto', padding: '2rem 1rem' }}>
      <h1>Le brouillon ne peut pas s’afficher ici</h1>
      <p>
        Une partie de cette page est vide ou incomplète. Complétez-la dans le portail, puis ouvrez
        de nouveau l’aperçu.
      </p>
      <p>
        <a href="#/">Revenir à l’accueil de l’aperçu</a>
      </p>
    </main>
  );
}

/** Affichée si une page plante : elle ne lit rien du contenu. */
export function ErrorPage() {
  if (isDraft()) return <DraftError />;
  return (
    <main className={styles.page} style={{ margin: '0 auto', padding: '2rem 1rem' }}>
      <h1>Cette page n’a pas pu s’afficher</h1>
      <p>
        Le problème ne vient pas de vous. Rechargez la page. Si cela ne suffit pas, repartez de
        l’accueil : votre progression est conservée.
      </p>
      <p>
        <a href={import.meta.env.BASE_URL}>Revenir à l’accueil</a>
      </p>
    </main>
  );
}
