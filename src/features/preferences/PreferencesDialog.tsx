import type { MouseEvent, Ref } from 'react';
import { clearProgress } from '@/features/progress/progressStore';
import { useStore } from '@/shared/lib/createStore';
import { Button } from '@/shared/ui/Button';
import { Choice } from '@/shared/ui/Choice';
import { preferencesStore, type Preferences } from './preferencesStore';
import styles from './PreferencesDialog.module.css';

interface Option<K extends keyof Preferences> {
  value: Preferences[K];
  label: string;
  /** Le nom d'une police s'écrit dans cette police : on la voit avant de la choisir. */
  inOwnFont?: boolean;
}

const TEXT_SIZES: Option<'textSize'>[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Grand' },
  { value: 'xlarge', label: 'Très grand' },
];

const THEMES: Option<'theme'>[] = [
  { value: 'auto', label: 'Comme mon appareil' },
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
];

const FONTS: Option<'readingFont'>[] = [
  { value: 'standard', label: 'Police du site' },
  { value: 'dyslexic', label: 'OpenDyslexic', inOwnFont: true },
];

const FONT_HINT =
  'OpenDyslexic est une police au dessin particulier, souvent proposée aux personnes dyslexiques. Certaines la trouvent plus confortable, d’autres non : essayez-la et gardez ce qui vous convient.';

function update<K extends keyof Preferences>(key: K, value: Preferences[K]): void {
  preferencesStore.update((current) => ({ ...current, [key]: value }));
}

function ChoiceGroup<K extends keyof Preferences>({
  name,
  legend,
  options,
  hint,
}: {
  name: K;
  legend: string;
  options: Option<K>[];
  /** Une phrase qui explique le choix, lue avec le groupe par les lecteurs d'écran. */
  hint?: string;
}) {
  const preferences = useStore(preferencesStore);
  const hintId = `aide-${name}`;
  return (
    <fieldset className={styles.group} aria-describedby={hint ? hintId : undefined}>
      <legend className={styles.legend}>{legend}</legend>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      <div className={styles.options}>
        {options.map((option) => (
          <Choice
            key={String(option.value)}
            type="radio"
            name={name}
            checked={preferences[name] === option.value}
            onChange={() => update(name, option.value)}
          >
            <span className={option.inOwnFont ? styles.dyslexicName : undefined}>
              {option.label}
            </span>
          </Choice>
        ))}
      </div>
    </fieldset>
  );
}

/** Un appui sur le fond vise la fenêtre elle-même : son contenu la couvre en entier. */
function closeFromOutside(event: MouseEvent<HTMLDialogElement>): void {
  if (event.target === event.currentTarget) event.currentTarget.close();
}

export function PreferencesDialog({ ref }: { ref: Ref<HTMLDialogElement> }) {
  const preferences = useStore(preferencesStore);

  return (
    // Au clavier, Échap ferme : le navigateur s'en charge.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      className={`lx-carte ${styles.dialog}`}
      aria-labelledby="titre-affichage"
      onClick={closeFromOutside}
    >
      <form method="dialog" className={styles.form}>
        <div className={`fenetre-tete ${styles.head}`}>
          <h2 id="titre-affichage">Affichage</h2>
          <div className={styles.gestes}>
            <button
              type="button"
              className="lx-touche lx-touche--petite fenetre-info"
              aria-expanded={false}
              aria-controls="dit-affichage"
            >
              <span>Qu’est-ce que c’est ?</span>
            </button>
            <button type="submit" className="lx-touche lx-touche--petite fenetre-fermer">
              Fermer
            </button>
          </div>
        </div>
        <p id="dit-affichage" className={`fenetre-dit ${styles.dit}`} hidden>
          Ici, vous réglez la taille du texte, la police et les couleurs. Ces réglages restent sur
          cet appareil.
        </p>
        <div className={styles.body}>
          <ChoiceGroup name="textSize" legend="Taille du texte" options={TEXT_SIZES} />
          <ChoiceGroup
            name="readingFont"
            legend="Police de lecture"
            options={FONTS}
            hint={FONT_HINT}
          />
          <ChoiceGroup name="theme" legend="Couleurs" options={THEMES} />
          <Choice
            type="checkbox"
            checked={preferences.reduceMotion}
            onChange={(event) => update('reduceMotion', event.target.checked)}
          >
            Réduire les mouvements des animations
          </Choice>
          <div className={styles.actions}>
            <Button
              variant="secondary"
              onClick={() => {
                if (window.confirm('Effacer votre progression sur cet appareil ?')) clearProgress();
              }}
            >
              Effacer ma progression
            </Button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
