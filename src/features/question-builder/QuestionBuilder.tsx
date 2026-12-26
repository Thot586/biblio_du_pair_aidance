import { editorial } from '@/content/editorial';
import { useState } from 'react';
import { Link } from 'react-router';
import { createStore, useStore } from '@/shared/lib/createStore';
import { Button } from '@/shared/ui/Button';
import { Choice } from '@/shared/ui/Choice';
import { CopyButton } from '@/shared/ui/CopyButton';
import { Field } from '@/shared/ui/Field';
import panel from '@/shared/ui/Panel.module.css';
import {
  EMPTY_ANSWERS,
  reviewQuestion,
  suggestQuestions,
  SUBJECT_FIELDS,
  type SubjectAnswers,
} from './questionLogic';

const textes = editorial.toolContent['atelier-question'];

interface Workshop {
  answers: SubjectAnswers;
  question: string;
}

const workshopStore = createStore<Workshop>('biblio-du:atelier-question:v1', {
  answers: EMPTY_ANSWERS,
  question: '',
});

const SELF_CHECKS = textes.selfChecks;

export function QuestionBuilder() {
  const { answers, question } = useStore(workshopStore);
  const [checks, setChecks] = useState<ReadonlySet<number>>(new Set());
  const suggestions = suggestQuestions(answers);
  const remarks = reviewQuestion(question);

  const setAnswer = (key: keyof SubjectAnswers, value: string) =>
    workshopStore.update((current) => ({
      ...current,
      answers: { ...current.answers, [key]: value },
    }));
  const setQuestion = (value: string) =>
    workshopStore.update((current) => ({ ...current, question: value }));

  return (
    <div className={panel.tool}>
      <section className={panel.step} aria-labelledby="etape-reponses">
        <h2 id="etape-reponses" className={panel.stepTitle}>
          {textes.answerHeading}
        </h2>
        <p>{textes.answerIntro}</p>
        {SUBJECT_FIELDS.map((field) => (
          <Field
            key={field.key}
            label={field.label}
            hint={field.hint}
            placeholder={`Exemple : ${field.example}`}
            value={answers[field.key]}
            onChange={(value) => setAnswer(field.key, value)}
          />
        ))}
      </section>

      <section className={panel.step} aria-labelledby="etape-idees">
        <h2 id="etape-idees" className={panel.stepTitle}>
          {textes.suggestionsHeading}
        </h2>
        {suggestions.length === 0 ? (
          <p>{textes.suggestionsEmpty}</p>
        ) : (
          <>
            <p>{textes.suggestionsIntro}</p>
            <ul className={panel.choices}>
              {suggestions.map((suggestion) => (
                <li key={suggestion}>
                  <Button
                    variant="secondary"
                    className={panel.proposal}
                    onClick={() => setQuestion(suggestion)}
                  >
                    {suggestion}
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className={panel.step} aria-labelledby="etape-question">
        <h2 id="etape-question" className={panel.stepTitle}>
          {textes.writeHeading}
        </h2>
        <Field
          multiline
          label="Ma question de recherche"
          hint={textes.writeHint}
          value={question}
          onChange={setQuestion}
        />
        {remarks.length > 0 && (
          <div role="status">
            <p>À regarder :</p>
            <ul className={panel.remarks}>
              {remarks.map((remark) => (
                <li key={remark}>{remark}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className={panel.step} aria-labelledby="etape-verifier">
        <h2 id="etape-verifier" className={panel.stepTitle}>
          {textes.checkHeading}
        </h2>
        <ul className={panel.choices}>
          {SELF_CHECKS.map((check, index) => (
            <li key={check}>
              <Choice
                type="checkbox"
                checked={checks.has(index)}
                onChange={() =>
                  setChecks((current) => {
                    const next = new Set(current);
                    if (next.has(index)) next.delete(index);
                    else next.add(index);
                    return next;
                  })
                }
              >
                {check}
              </Choice>
            </li>
          ))}
        </ul>
        {question.trim() && (
          <div className={`lx-carte ${panel.result}`}>
            <p>{question}</p>
            <div className={panel.actions}>
              <CopyButton label="Copier ma question" html={question} text={question} />
              <Link to="/outils/mes-mots-de-recherche">Trouver mes mots de recherche</Link>
            </div>
          </div>
        )}
        <p className={panel.note}>{textes.deviceNote}</p>
      </section>
    </div>
  );
}
