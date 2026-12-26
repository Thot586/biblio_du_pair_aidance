import { editorial } from '@/content/editorial';
import { useState } from 'react';
import { createStore, useStore } from '@/shared/lib/createStore';
import { Button } from '@/shared/ui/Button';
import { CopyButton } from '@/shared/ui/CopyButton';
import { Field } from '@/shared/ui/Field';
import { findSensitiveData } from '@/features/prompt-builder/promptLogic';
import panel from '@/shared/ui/Panel.module.css';
import {
  DECLARATION_STEPS,
  declarationToHtml,
  declarationToText,
  type DeclarationRow,
} from './declaration';
import styles from './AiDeclaration.module.css';

const textes = editorial.toolContent['declaration-ia'];

const rowsStore = createStore<DeclarationRow[]>('biblio-du:declaration-ia:v1', []);

const EMPTY_DRAFT = { tool: '', step: DECLARATION_STEPS[0], prompt: '', check: '' };

export function AiDeclaration() {
  const rows = useStore(rowsStore);
  const [draft, setDraft] = useState<Omit<DeclarationRow, 'id'>>(EMPTY_DRAFT);
  const sensitive = findSensitiveData(`${draft.prompt} ${draft.check}`);
  const canAdd = Boolean(draft.tool.trim());

  const add = () => {
    rowsStore.update((current) => [...current, { ...draft, id: crypto.randomUUID() }]);
    setDraft(EMPTY_DRAFT);
  };

  return (
    <div className={panel.tool}>
      <section className={panel.step} aria-labelledby="declaration-ajouter">
        <h2 id="declaration-ajouter" className={panel.stepTitle}>
          {textes.recordHeading}
        </h2>
        <p>{textes.recordIntro}</p>
        <Field
          label="Quel outil ?"
          placeholder={textes.toolExample}
          value={draft.tool}
          onChange={(tool) => setDraft({ ...draft, tool })}
        />
        <div className={styles.selectField}>
          <label htmlFor="etape-ia">À quelle étape ?</label>
          <select
            id="etape-ia"
            className="lx-champ"
            value={draft.step}
            onChange={(event) => setDraft({ ...draft, step: event.target.value })}
          >
            {DECLARATION_STEPS.map((step) => (
              <option key={step} value={step}>
                {step}
              </option>
            ))}
          </select>
        </div>
        <Field
          multiline
          label="Quelle demande avez-vous écrite ?"
          hint={textes.promptHint}
          value={draft.prompt}
          onChange={(prompt) => setDraft({ ...draft, prompt })}
        />
        <Field
          multiline
          label="Qu’avez-vous vérifié ou modifié ?"
          placeholder={textes.verificationExample}
          value={draft.check}
          onChange={(check) => setDraft({ ...draft, check })}
        />
        {sensitive.length > 0 && (
          <p role="alert" className={panel.remarks}>
            Votre annexe sera lue par le jury : retirez toute information qui permettrait de
            reconnaître une personne ({sensitive[0]?.text}).
          </p>
        )}
        <div className={panel.actions}>
          <Button onClick={add} disabled={!canAdd}>
            Ajouter cette ligne
          </Button>
        </div>
      </section>

      <section className={panel.step} aria-labelledby="declaration-tableau">
        <h2 id="declaration-tableau" className={panel.stepTitle}>
          {textes.tableHeading}
        </h2>
        {rows.length === 0 ? (
          <p>{textes.tableEmpty}</p>
        ) : (
          <>
            <ul className={styles.rows}>
              {rows.map((row) => (
                <li key={row.id} className={styles.row}>
                  <p>
                    <strong>{row.tool}</strong>, {row.step.toLowerCase()}
                  </p>
                  {row.prompt && <p>Demande : {row.prompt}</p>}
                  {row.check && <p>Vérification : {row.check}</p>}
                  <Button
                    variant="secondary"
                    onClick={() =>
                      rowsStore.update((current) => current.filter((item) => item.id !== row.id))
                    }
                  >
                    Retirer
                  </Button>
                </li>
              ))}
            </ul>
            <div className={panel.actions}>
              <CopyButton
                label="Copier le tableau pour Word"
                html={declarationToHtml(rows)}
                text={declarationToText(rows)}
              />
            </div>
          </>
        )}
        <p className={panel.note}>{textes.appendixAdvice}</p>
      </section>
    </div>
  );
}
