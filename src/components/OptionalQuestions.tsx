import { useId, useState, type ReactNode } from 'react';
import type { AnswerField } from '../adapters';
import type { HomeGroup, QuestionView } from '../state/optionalQuestions';
import { strings } from '../strings';
import styles from './OptionalQuestions.module.css';

type Props = {
  questions: readonly QuestionView[];
  /** Goes up each time a press of Calculate was stopped by an answer; the section opens on each. */
  blocked?: number;
  onChange: (field: AnswerField, text: string) => void;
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

/** A hint longer than this many characters is shown as closed help under its box. */
const LONG_HINT = 160;

const GROUP_ORDER: readonly HomeGroup[] = ['rent', 'own'];

// Display only: the boxes, their words and problems come ready from the page
// hook. Closed by default, so the form is the one it always was. Home
// questions, when a place asks them, sit under "Your home" in two closed
// groups, so a renter is not shown the owner's questions unless they open them.
export function OptionalQuestions({ questions, blocked = 0, onChange }: Props) {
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
        {q.hint.length > LONG_HINT ? (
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
  const home = GROUP_ORDER.map((group) => ({
    group,
    members: questions.filter((q) => q.group === group),
  })).filter((g) => g.members.length > 0);
  const groupTitle = { rent: copy.home.rentGroup, own: copy.home.ownGroup };
  return (
    <Disclosure summary={copy.toggle} blocked={blocked}>
      <div className={styles.questions}>
        <p className={styles.intro}>{copy.intro}</p>
        {plain.map(field)}
        {home.length > 0 && (
          <div className={styles.home}>
            <Disclosure summary={copy.home.heading} blocked={blocked}>
              <div className={styles.questions}>
                {home.map((g) => (
                  <div className={styles.group} key={g.group}>
                    <Disclosure summary={groupTitle[g.group]} blocked={blocked}>
                      <div className={styles.questions}>
                        {g.members.map(field)}
                      </div>
                    </Disclosure>
                  </div>
                ))}
              </div>
            </Disclosure>
          </div>
        )}
      </div>
    </Disclosure>
  );
}
