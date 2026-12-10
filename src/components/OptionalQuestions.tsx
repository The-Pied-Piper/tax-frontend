import { useId, useState, type ReactNode } from 'react';
import type { AnswerField } from '../adapters';
import {
  NO_HOME_TICKS,
  type HomeGroup,
  type HomeTicks,
  type QuestionView,
} from '../state/optionalQuestions';
import { strings } from '../strings';
import styles from './OptionalQuestions.module.css';

type Props = {
  questions: readonly QuestionView[];
  /** Goes up each time a press of Calculate was stopped by an answer; the section opens on each. */
  blocked?: number;
  onChange: (field: AnswerField, text: string) => void;
  /** Which home groups are ticked; none when not given. */
  home?: HomeTicks;
  onHomeChange?: (group: HomeGroup, ticked: boolean) => void;
  /** The tax year the home questions ask about; without it they are not drawn. */
  year?: number;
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

const HOME_GROUPS: readonly HomeGroup[] = ['rent', 'own'];

// Display only: the boxes, their words and problems come ready from the page
// hook. Closed by default, so the form is the one it always was. When a place
// asks home questions, one plain question with tick boxes picks which of them
// show: Rent and Own where both are asked (tick both if both apply), or a
// single Yes where only rent is asked.
export function OptionalQuestions({
  questions,
  blocked = 0,
  onChange,
  home = NO_HOME_TICKS,
  onHomeChange,
  year,
}: Props) {
  const id = useId();
  if (questions.length === 0) return null;
  const copy = strings.optionalQuestions;

  function help(hintId: string, hint: string) {
    // Every explanation stays closed until asked for, so the form stays short.
    return (
      <details className={styles.help}>
        <summary className={styles.helpSummary}>{copy.moreHelp}</summary>
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      </details>
    );
  }

  function problem(q: QuestionView, errorId: string) {
    return (
      q.problem && (
        <p id={errorId} className={styles.error} role="alert">
          {q.problem}
        </p>
      )
    );
  }

  function yesNoField(q: QuestionView) {
    const name = `${id}-${q.field}`;
    const hintId = `${name}-hint`;
    const errorId = `${name}-error`;
    const choices = [
      { value: '1', words: copy.home.yes },
      { value: '0', words: copy.home.no },
    ];
    return (
      <fieldset className={styles.yesNo} key={q.field}>
        <legend className={styles.yesNoLegend}>{q.label}</legend>
        <div className={styles.choices}>
          {choices.map(({ value, words }) => (
            <label key={value} className={styles.choice}>
              <input
                type="radio"
                name={name}
                value={value}
                checked={q.value === value}
                aria-describedby={q.problem ? `${hintId} ${errorId}` : hintId}
                onChange={() => {
                  onChange(q.field, value);
                }}
              />
              {words}
            </label>
          ))}
          {q.value !== '' && (
            <button
              type="button"
              className={styles.clear}
              onClick={() => {
                onChange(q.field, '');
              }}
            >
              {copy.home.clear}
            </button>
          )}
        </div>
        {help(hintId, q.hint)}
        {problem(q, errorId)}
      </fieldset>
    );
  }

  function field(q: QuestionView) {
    if (q.yesNo) return yesNoField(q);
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
        {help(hintId, q.hint)}
        {problem(q, errorId)}
      </div>
    );
  }

  const plain = questions.filter((q) => q.group === undefined);
  const shown = questions.filter((q) => q.group !== undefined && home[q.group]);
  const groups = HOME_GROUPS.filter((g) =>
    questions.some((q) => q.group === g),
  );
  const both = groups.length > 1;
  const homeCopy = copy.home;
  const legend =
    year === undefined || groups.length === 0
      ? null
      : both
        ? homeCopy.rentOrOwnLegend(year)
        : homeCopy.rentLegend(year);
  return (
    <Disclosure summary={copy.toggle} blocked={blocked}>
      <div className={styles.questions}>
        <p className={styles.intro}>{copy.intro}</p>
        {plain.map(field)}
        {legend !== null && (
          <fieldset className={styles.home}>
            <legend className={styles.homeLegend}>{legend}</legend>
            <div className={styles.choices}>
              {groups.map((group) => (
                <label key={group} className={styles.choice}>
                  <input
                    type="checkbox"
                    name={`${id}-home-${group}`}
                    checked={home[group]}
                    onChange={(e) => {
                      onHomeChange?.(group, e.target.checked);
                    }}
                  />
                  {both ? homeCopy[group] : homeCopy.yes}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {legend !== null && shown.map(field)}
      </div>
    </Disclosure>
  );
}
