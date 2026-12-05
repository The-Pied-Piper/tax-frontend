import { useId, useState } from 'react';
import type { AnswerField } from '../adapters';
import type { QuestionView } from '../state/optionalQuestions';
import { strings } from '../strings';
import styles from './OptionalQuestions.module.css';

type Props = {
  questions: readonly QuestionView[];
  onChange: (field: AnswerField, text: string) => void;
};

// Display only: the boxes, their words and problems come ready from the page
// hook. Closed by default, so the form is the one it always was.
export function OptionalQuestions({ questions, onChange }: Props) {
  const id = useId();
  const [opened, setOpened] = useState(false);
  if (questions.length === 0) return null;
  return (
    // A problem opens the section, so the reason Calculate did nothing is never hidden.
    <details
      open={opened || questions.some((q) => q.problem !== null)}
      onToggle={(e) => {
        setOpened(e.currentTarget.open);
      }}
    >
      <summary className={styles.summary}>
        {strings.optionalQuestions.toggle}
      </summary>
      <div className={styles.questions}>
        <p className={styles.intro}>{strings.optionalQuestions.intro}</p>
        {questions.map((q) => {
          const inputId = `${id}-${q.field}`;
          const hintId = `${inputId}-hint`;
          const errorId = `${inputId}-error`;
          return (
            <div className={styles.field} key={q.field}>
              <label htmlFor={inputId}>{q.label}</label>
              <div className={q.problem ? styles.boxBad : styles.box}>
                <input
                  id={inputId}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={q.maxLength}
                  value={q.value}
                  onChange={(e) => {
                    onChange(q.field, e.target.value);
                  }}
                  aria-invalid={q.problem !== null}
                  aria-describedby={q.problem ? `${hintId} ${errorId}` : hintId}
                />
              </div>
              <span id={hintId} className={styles.hint}>
                {q.hint}
              </span>
              {q.problem && (
                <p id={errorId} className={styles.error} role="alert">
                  {q.problem}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </details>
  );
}
