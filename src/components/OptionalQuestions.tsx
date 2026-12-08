import { useId, useState, type ReactNode } from 'react';
import type { AnswerField } from '../adapters';
import {
  DEFAULT_HOME_CHOICE,
  type HomeChoice,
  type QuestionView,
} from '../state/optionalQuestions';
import { strings } from '../strings';
import styles from './OptionalQuestions.module.css';

type Props = {
  questions: readonly QuestionView[];
  /** Goes up each time a press of Calculate was stopped by an answer; the section opens on each. */
  blocked?: number;
  onChange: (field: AnswerField, text: string) => void;
  /** The answer to "Do you rent or own your home?"; Other when not given. */
  home?: HomeChoice;
  onHomeChange?: (home: HomeChoice) => void;
};

// A closed-by-default disclosure that a stopped press of Calculate opens, even
// after it was closed by hand, so the reason is never hidden.
function Disclosure({
  summary,
  blocked,
  children,
}: {
  summary: string;
  blocked: number;
  children: ReactNode;
}) {
  const [opened, setOpened] = useState(false);
  const [seenBlocked, setSeenBlocked] = useState(blocked);
  if (blocked !== seenBlocked) {
    setSeenBlocked(blocked);
    setOpened(true);
  }
  return (
    <details
      open={opened}
      onToggle={(e) => {
        setOpened(e.currentTarget.open);
      }}
    >
      <summary className={styles.summary}>{summary}</summary>
      {children}
    </details>
  );
}

const HOME_CHOICES: readonly HomeChoice[] = ['rent', 'own', 'other'];

// Display only: the boxes, their words and problems come ready from the page
// hook. Closed by default, so the form is the one it always was. When a place
// asks home questions, one plain question "Do you rent or own your home?" with
// Rent, Own and Other (the default) picks which of them show.
export function OptionalQuestions({
  questions,
  blocked = 0,
  onChange,
  home = DEFAULT_HOME_CHOICE,
  onHomeChange,
}: Props) {
  const id = useId();
  if (questions.length === 0) return null;
  const copy = strings.optionalQuestions;

  function field(q: QuestionView) {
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
            inputMode={q.decimal ? 'decimal' : 'numeric'}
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
        {q.foldHint ? (
          // A long explanation stays closed until asked for, so the form stays short.
          <details className={styles.help}>
            <summary className={styles.helpSummary}>{copy.moreHelp}</summary>
            <span id={hintId} className={styles.hint}>
              {q.hint}
            </span>
          </details>
        ) : (
          <span id={hintId} className={styles.hint}>
            {q.hint}
          </span>
        )}
        {q.problem && (
          <p id={errorId} className={styles.error} role="alert">
            {q.problem}
          </p>
        )}
      </div>
    );
  }

  const plain = questions.filter((q) => q.group === undefined);
  const hasHome = questions.some((q) => q.group !== undefined);
  const chosen = questions.filter((q) => q.group === home);
  const homeCopy = copy.home;
  return (
    <Disclosure summary={copy.toggle} blocked={blocked}>
      <div className={styles.questions}>
        <p className={styles.intro}>{copy.intro}</p>
        {plain.map(field)}
        {hasHome && (
          <fieldset className={styles.home}>
            <legend className={styles.homeLegend}>{homeCopy.legend}</legend>
            <div className={styles.choices}>
              {HOME_CHOICES.map((choice) => (
                <label key={choice} className={styles.choice}>
                  <input
                    type="radio"
                    name={`${id}-home`}
                    value={choice}
                    checked={home === choice}
                    onChange={() => {
                      onHomeChange?.(choice);
                    }}
                  />
                  {homeCopy[choice]}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {chosen.map(field)}
      </div>
    </Disclosure>
  );
}
