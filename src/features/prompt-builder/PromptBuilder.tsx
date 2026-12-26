import { editorial } from '@/content/editorial';
import { useState } from 'react';
import { Choice } from '@/shared/ui/Choice';
import { CopyButton } from '@/shared/ui/CopyButton';
import { Field } from '@/shared/ui/Field';
import { InlineText } from '@/shared/ui/InlineText';
import panel from '@/shared/ui/Panel.module.css';
import { buildPrompt, EMPTY_PROMPT, findSensitiveData, type PromptFields } from './promptLogic';

const textes = editorial.toolContent['preparer-prompt'];

const FIELD_KEYS = ['action', 'context', 'tone', 'identity', 'format'] as const;
const FIELDS = FIELD_KEYS.map((key) => ({ key, ...textes.fields[key] }));

export function PromptBuilder() {
  const [fields, setFields] = useState<PromptFields>(EMPTY_PROMPT);
  const prompt = buildPrompt(fields);
  const sensitive = findSensitiveData(prompt);

  return (
    <div className={panel.tool}>
      <section className={panel.step} aria-labelledby="prompt-actif">
        <h2 id="prompt-actif" className={panel.stepTitle}>
          {textes.inputHeading}
        </h2>
        <p>
          <InlineText text={textes.inputIntro} />
        </p>
        {FIELDS.map((field) => (
          <Field
            key={field.key}
            multiline={field.key === 'action' || field.key === 'context'}
            label={field.label}
            hint={field.hint}
            placeholder={`Exemple : ${field.example}`}
            value={fields[field.key]}
            onChange={(value) => setFields((current) => ({ ...current, [field.key]: value }))}
          />
        ))}
        <Choice
          type="checkbox"
          checked={fields.askQuestions}
          onChange={(event) =>
            setFields((current) => ({ ...current, askQuestions: event.target.checked }))
          }
        >
          {textes.askQuestions}
        </Choice>
      </section>

      <section className={panel.step} aria-labelledby="prompt-resultat" aria-live="polite">
        <h2 id="prompt-resultat" className={panel.stepTitle}>
          {textes.resultHeading}
        </h2>
        {!prompt ? (
          <p>{textes.resultEmpty}</p>
        ) : (
          <div className={`lx-carte ${panel.result}`}>
            <p style={{ whiteSpace: 'pre-line' }}>{prompt}</p>

            {sensitive.length > 0 && (
              <div role="alert">
                <p>
                  <strong>Attention, votre demande semble contenir :</strong>
                </p>
                <ul className={panel.remarks}>
                  {sensitive.map((match) => (
                    <li key={`${match.label}-${match.text}`}>
                      {match.label} (« {match.text} »)
                    </li>
                  ))}
                </ul>
                <p>Retirez ces informations avant de l’envoyer à une IA.</p>
              </div>
            )}

            <div className={panel.actions}>
              <CopyButton label="Copier ma demande" html={prompt} text={prompt} />
            </div>
            <p className={panel.note}>
              <InlineText text={textes.proofreadAdvice} />
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
