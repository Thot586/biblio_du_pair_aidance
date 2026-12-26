import { editorial } from '@/content/editorial';
import { Term } from '@/shared/ui/Term';
import { createStore, useStore } from '@/shared/lib/createStore';
import { Button } from '@/shared/ui/Button';
import { CopyButton } from '@/shared/ui/CopyButton';
import { ExternalLink } from '@/shared/ui/ExternalLink';
import { Field } from '@/shared/ui/Field';
import { MoreDetails } from '@/shared/ui/MoreDetails';
import panel from '@/shared/ui/Panel.module.css';
import {
  frenchEquation,
  otherLinks,
  parseWords,
  primaryLinks,
  suggestEnglish,
  type Idea,
  type SearchLink,
} from './searchLogic';

const textes = editorial.toolContent['constructeur-equation'];

const EMPTY_IDEA: Idea = { french: '', english: '' };
const MAXIMUM_IDEAS = 3;

const ideasStore = createStore<Idea[]>('biblio-du:mots:v1', [EMPTY_IDEA, EMPTY_IDEA]);

function LinkList({ links }: { links: readonly SearchLink[] }) {
  return (
    <ul className={panel.choices}>
      {links.map((link) => (
        <li key={link.url}>
          <ExternalLink href={link.url}>
            Chercher dans {link.name} ({link.language})
          </ExternalLink>
          <p className={panel.note}>{link.query}</p>
        </li>
      ))}
    </ul>
  );
}

export function SearchBuilder() {
  const ideas = useStore(ideasStore);
  const equation = frenchEquation(ideas);
  const main = primaryLinks(ideas);
  const others = otherLinks(ideas);

  const update = (index: number, change: Partial<Idea>) =>
    ideasStore.update((current) =>
      current.map((idea, position) => (position === index ? { ...idea, ...change } : idea)),
    );

  const addSuggestion = (index: number, word: string, idea: Idea) => {
    const words = parseWords(idea.english);
    if (!words.includes(word)) update(index, { english: [...words, word].join(', ') });
  };

  return (
    <div className={panel.tool}>
      <section className={panel.step} aria-labelledby="mots-idees">
        <h2 id="mots-idees" className={panel.stepTitle}>
          {textes.ideasHeading}
        </h2>
        <p>{textes.ideasIntro}</p>
        {ideas.map((idea, index) => {
          const suggestions = suggestEnglish(idea.french).filter(
            (word) => !parseWords(idea.english).includes(word),
          );
          return (
            <fieldset key={index} className={panel.step}>
              <legend className={panel.stepTitle}>Idée {index + 1}</legend>
              <Field
                label="Mes mots en français"
                value={idea.french}
                onChange={(french) => update(index, { french })}
              />
              <Field
                label="Mes mots en anglais"
                hint={textes.englishHint}
                value={idea.english}
                onChange={(english) => update(index, { english })}
              />
              {suggestions.length > 0 && (
                <div className={panel.actions}>
                  <span>Suggestions :</span>
                  {suggestions.map((word) => (
                    <Button
                      key={word}
                      variant="secondary"
                      onClick={() => addSuggestion(index, word, idea)}
                    >
                      Ajouter « {word} »
                    </Button>
                  ))}
                </div>
              )}
            </fieldset>
          );
        })}
        {ideas.length < MAXIMUM_IDEAS && (
          <div className={panel.actions}>
            <Button
              variant="secondary"
              onClick={() => ideasStore.update((current) => [...current, EMPTY_IDEA])}
            >
              Ajouter une idée
            </Button>
          </div>
        )}
      </section>

      <section className={panel.step} aria-labelledby="mots-equation">
        <h2 id="mots-equation" className={panel.stepTitle}>
          2. Votre <Term id="equation" label="équation de recherche" />
        </h2>
        {equation ? (
          <div className={`lx-carte ${panel.result}`}>
            <p>{equation}</p>
            <div className={panel.actions}>
              <CopyButton label="Copier mon équation" html={equation} text={equation} />
            </div>
            <p className={panel.note}>{textes.logAdvice}</p>
          </div>
        ) : (
          <p>{textes.equationEmpty}</p>
        )}
      </section>

      <section className={panel.step} aria-labelledby="mots-lancer">
        <h2 id="mots-lancer" className={panel.stepTitle}>
          {textes.searchHeading}
        </h2>
        {main.length === 0 ? (
          <p>{textes.searchEmpty}</p>
        ) : (
          <>
            <p>{textes.searchAdvice}</p>
            <LinkList links={main} />
            {others.length > 0 && (
              <MoreDetails title={textes.otherSearches}>
                <LinkList links={others} />
              </MoreDetails>
            )}
          </>
        )}
        <p className={panel.note}>{textes.deviceNote}</p>
      </section>
    </div>
  );
}
