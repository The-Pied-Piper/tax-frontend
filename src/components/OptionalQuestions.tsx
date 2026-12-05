import { useId, useState } from 'react';
import type { AnswerField } from '../adapters';
import type { QuestionView } from '../state/optionalQuestions';
import { strings } from '../strings';
import styles from './OptionalQuestions.module.css';

type Props = {
  questions: readonly QuestionView[];
  /** Goes up each time a press of Calculate was stopped by an answer; the section opens on each. */
  blocked?: number;
  onChange: (field: AnswerField, text: string) => void;
};

// Display only: the boxes, their words and problems come ready from the page
// hook. Closed by default, so the form is the one it always was.
export function OptionalQuestions({ questions, blocked = 0, onChange }: Props) {
  const id = useId();
  const [opened, setOpened] = useState(false);
  const [seenBlocked, setSeenBlocked] = useState(blocked);
  if (blocked !== seenBlocked) {
    // A stopped press opens the section, even after it was closed by hand, so the reason is never hidden.
    setSeenBlocked(blocked);
    setOpened(true);
  }
  if (questions.length === 0) return null;
  return (
    <details
      open={opened}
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
