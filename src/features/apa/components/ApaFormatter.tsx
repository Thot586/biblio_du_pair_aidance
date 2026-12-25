import { editorial } from '@/content/editorial';
import { useState } from 'react';
import { Link } from 'react-router';
import { citeInText, personalCommunication, withPage } from '../domain/citeInText';
import { formatReference, segmentsToHtml, segmentsToPlainText } from '../domain/formatReference';
import {
  missingInformation,
  SOURCE_TYPES,
  sourceTypeDefinition,
  type FieldSpec,
  type SourceTypeDefinition,
} from '../domain/sourceTypes';
import type { Creator, PersonName, ReferenceEntry, SourceType } from '../domain/types';
import { addReference } from '../referenceListStore';
import { Button } from '@/shared/ui/Button';
import { CopyButton } from '@/shared/ui/CopyButton';
import { Field } from '@/shared/ui/Field';
import { MoreDetails } from '@/shared/ui/MoreDetails';
import { CreatorsEditor } from './CreatorsEditor';
import { QuickFill } from './QuickFill';
import { ReferenceLegend, ReferenceText } from './ReferenceText';
import { ReferenceListPanel } from './ReferenceListPanel';
import panel from '@/shared/ui/Panel.module.css';
import styles from './ApaFormatter.module.css';

const textes = editorial.toolContent['mise-en-forme-apa'];

const EMPTY_PERSON: Creator = { kind: 'person', family: '', given: '' };

const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
] as const;

function emptyEntry(type: SourceType): ReferenceEntry {
  const hasCreators = sourceTypeDefinition(type).hasCreators;
  return { type, creators: hasCreators ? [EMPTY_PERSON] : [], title: '' };
}

/** Les lignes vides du formulaire ne doivent pas apparaître dans la référence. */
function withoutEmptyCreators(entry: ReferenceEntry): ReferenceEntry {
  const filled = (creator: Creator) =>
    creator.kind === 'person' ? Boolean(creator.family.trim()) : Boolean(creator.name.trim());
  const editors = entry.editors?.filter(filled);
  return {
    ...entry,
    creators: entry.creators.filter(filled),
    ...(editors ? { editors } : {}),
  };
}

function TypeChoice({
  definition,
  selected,
  onSelect,
}: {
  definition: SourceTypeDefinition;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <label className={styles.typeChoice} data-selected={selected}>
      <input type="radio" name="type-document" checked={selected} onChange={onSelect} />
      <span>
        <span className={styles.typeLabel}>{definition.label}</span>
        <span className={styles.typeClue}>{definition.clue}</span>
      </span>
    </label>
  );
}

function DateFields({
  entry,
  fullDate,
  onChange,
}: {
  entry: ReferenceEntry;
  fullDate: boolean;
  onChange: (date: ReferenceEntry['date']) => void;
}) {
  const date = entry.date ?? { year: '' };
  return (
    <div className={styles.dateRow}>
      <Field
        label="Année"
        hint={fullDate ? 'Laissez vide s’il n’y a pas de date.' : undefined}
        inputMode="numeric"
        placeholder={textes.yearExample}
        value={date.year}
        onChange={(year) => onChange({ ...date, year })}
      />
      {fullDate && (
        <>
          <div className={styles.monthField}>
            <label htmlFor="mois">Mois</label>
            <select
              id="mois"
              value={date.month ?? ''}
              onChange={(event) => onChange({ ...date, month: event.target.value })}
            >
              <option value="">Inconnu</option>
              {MONTHS.map((month) => (
                <option key={month} value={month}>
                  {month}
                </option>
              ))}
            </select>
          </div>
          <Field
            label="Jour"
            inputMode="numeric"
            value={date.day ?? ''}
            onChange={(day) => onChange({ ...date, day })}
          />
        </>
      )}
    </div>
  );
}

function SpokenSourceHelper() {
  const [person, setPerson] = useState('');
  const [date, setDate] = useState('');
  const citation = personalCommunication(person || 'A. Martin', date || '3 mars 2026');
  return (
    <div className={panel.step}>
      <p>{textes.spokenAdvice}</p>
      <Field
        label="Initiale et nom"
        placeholder={textes.personExample}
        value={person}
        onChange={setPerson}
      />
      <Field label="Date" placeholder={textes.dateExample} value={date} onChange={setDate} />
      <p className={styles.citation}>{citation}</p>
      <p className={panel.note}>{textes.appendixAdvice}</p>
    </div>
  );
}

export function ApaFormatter() {
  const [entry, setEntry] = useState<ReferenceEntry>(() => emptyEntry('article'));
  const [page, setPage] = useState('');
  const [added, setAdded] = useState(false);

  const definition = sourceTypeDefinition(entry.type);
  const clean = withoutEmptyCreators(entry);
  const segments = formatReference(clean);
  const missing = missingInformation(clean);
  const citation = citeInText(clean);
  const hasContent = Boolean(entry.title.trim());

  const change = (next: ReferenceEntry) => {
    setEntry(next);
    setAdded(false);
  };
  const setField = (field: FieldSpec, value: string) => change({ ...entry, [field.key]: value });
  const selectType = (type: SourceType) => change({ ...emptyEntry(type), title: entry.title });

  return (
    <div className={panel.tool}>
      <section className={panel.step} aria-labelledby="etape-raccourci">
        <h2 id="etape-raccourci" className={panel.stepTitle}>
          {textes.quickHeading}
        </h2>
        <QuickFill onFill={change} />
      </section>

      <section className={panel.step} aria-labelledby="etape-type">
        <h2 id="etape-type" className={panel.stepTitle}>
          {textes.typeHeading}
        </h2>
        <p>{textes.typeAdvice}</p>
        <div className={styles.types}>
          {SOURCE_TYPES.filter((type) => type.frequent).map((type) => (
            <TypeChoice
              key={type.id}
              definition={type}
              selected={entry.type === type.id}
              onSelect={() => selectType(type.id)}
            />
          ))}
        </div>
        <MoreDetails title={textes.otherTypes}>
          <div className={styles.types}>
            {SOURCE_TYPES.filter((type) => !type.frequent).map((type) => (
              <TypeChoice
                key={type.id}
                definition={type}
                selected={entry.type === type.id}
                onSelect={() => selectType(type.id)}
              />
            ))}
          </div>
        </MoreDetails>
        <MoreDetails title={textes.spokenHeading}>
          <SpokenSourceHelper />
        </MoreDetails>
        <MoreDetails title={textes.aiHeading}>
          <p>{textes.aiAdvice}</p>
          <p>
            <Link to="/outils/declaration-ia">Préparer ma déclaration d’usage de l’IA</Link>
          </p>
        </MoreDetails>
      </section>

      <section className={panel.step} aria-labelledby="etape-champs">
        <h2 id="etape-champs" className={panel.stepTitle}>
          {textes.fieldsHeading}
        </h2>
        <p>{textes.fieldsIntro}</p>

        {definition.hasCreators && (
          <CreatorsEditor
            legend={definition.creatorsLabel}
            creators={entry.creators}
            onChange={(creators) => change({ ...entry, creators })}
          />
        )}
        {definition.canBeEdited && (
          <label className={panel.choice}>
            <input
              type="checkbox"
              checked={Boolean(entry.creatorsAreEditors)}
              onChange={(event) => change({ ...entry, creatorsAreEditors: event.target.checked })}
            />
            {textes.editedBookAdvice}
          </label>
        )}
        <DateFields
          entry={entry}
          fullDate={definition.fullDate}
          onChange={(date) => change(date ? { ...entry, date } : entry)}
        />
        {definition.fields.map((field) => (
          <Field
            key={field.key}
            label={field.label}
            hint={field.hint}
            placeholder={field.placeholder}
            value={String(entry[field.key] ?? '')}
            onChange={(value) => setField(field, value)}
          />
        ))}
        {definition.hasEditors && (
          <CreatorsEditor
            legend="Personnes qui dirigent le livre, s’il y en a"
            creators={entry.editors ?? []}
            allowOrganizations={false}
            onChange={(editors) => change({ ...entry, editors: editors as PersonName[] })}
          />
        )}
      </section>

      <section className={panel.step} aria-labelledby="etape-resultat" aria-live="polite">
        <h2 id="etape-resultat" className={panel.stepTitle}>
          {textes.resultHeading}
        </h2>
        {!hasContent ? (
          <p>{textes.resultEmpty}</p>
        ) : (
          <div className={panel.result}>
            <ReferenceText segments={segments} />
            <ReferenceLegend />
            {missing.length > 0 && (
              <p className={styles.missing}>Il manque encore : {missing.join(', ')}.</p>
            )}
            <div className={panel.actions}>
              <CopyButton html={segmentsToHtml(segments)} text={segmentsToPlainText(segments)} />
              <Button
                disabled={added}
                onClick={() => {
                  addReference(clean);
                  setAdded(true);
                }}
              >
                {added ? 'Ajoutée à ma liste' : 'Ajouter à ma liste'}
              </Button>
            </div>
            <p className={panel.note}>{textes.proofreadAdvice}</p>
          </div>
        )}
      </section>

      {hasContent && (
        <section className={panel.step} aria-labelledby="etape-texte">
          <h2 id="etape-texte" className={panel.stepTitle}>
            {textes.citationHeading}
          </h2>
          <ul className={styles.citations}>
            {citation.firstMention && (
              <li>
                La première fois : <span className={styles.citation}>{citation.firstMention}</span>
              </li>
            )}
            <li>
              À la fin d’une phrase :{' '}
              <span className={styles.citation}>{withPage(citation.parenthetical, page)}</span>
            </li>
            <li>
              Dans la phrase : Selon <span className={styles.citation}>{citation.narrative}</span>,
              …
            </li>
          </ul>
          <Field
            label="Vous recopiez une phrase mot pour mot ? Indiquez la page"
            hint={textes.quoteAdvice}
            placeholder={textes.pageExample}
            value={page}
            onChange={setPage}
          />
        </section>
      )}

      <section className={panel.step} aria-labelledby="etape-liste">
        <h2 id="etape-liste" className={panel.stepTitle}>
          {textes.listHeading}
        </h2>
        <ReferenceListPanel />
      </section>
    </div>
  );
}
